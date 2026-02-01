"use client"

import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';
import { AlertTriangle, Camera, CheckCircle, Eye, Shield, Info } from 'lucide-react';
import { Card } from './ui/card';

interface FaceMonitorProps {
    onViolation: (reason: string) => void;
    onStatusChange?: (status: { type: 'ok' | 'warning' | 'error', message: string }) => void;
    examId: string;
    userId: string;
}

const FaceMonitor: React.FC<FaceMonitorProps> = ({ onViolation, onStatusChange, examId, userId }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [isMonitoring, setIsMonitoring] = useState(false);
    const [status, setStatus] = useState<string>('Initializing...');
    const [faceCount, setFaceCount] = useState(0);
    const [lastViolationTime, setLastViolationTime] = useState(0);

    // Buffers to prevent flickering detections
    const noFaceBuffer = useRef(0);
    const multiFaceBuffer = useRef(0);
    const movementBuffer = useRef(0);
    const activeViolations = useRef<Set<string>>(new Set());

    const VIOLATION_DEBOUNCE = 3000; // 3 seconds between alerts

    useEffect(() => {
        let isMounted = true;

        const loadModels = async () => {
            const MODEL_URL = '/models';
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
                ]);
                if (isMounted) {
                    setModelsLoaded(true);
                    setStatus('Ready');
                    startVideo();
                }
            } catch (err) {
                if (isMounted) {
                    console.error("Error loading face-api models:", err);
                    setStatus('Error loading AI');
                }
            }
        };
        loadModels();

        // Cleanup video stream on unmount
        return () => {
            isMounted = false;
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
                videoRef.current.srcObject = null;
            }
        };
    }, []);

    const startVideo = () => {
        navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                frameRate: { ideal: 15 }
            }
        })
            .then((stream) => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setIsMonitoring(true);
                } else {
                    // Component unmounted before stream was acquired, stop it immediately
                    // This prevents 'NotReadableError' on next mount due to camera still being in use
                    stream.getTracks().forEach(track => track.stop());
                }
            })
            .catch((err) => {
                console.error("Error starting webcam:", err);
                if (err.name === 'NotReadableError') {
                    setStatus('Camera Busy');
                    onViolation("Camera is in use by another application");
                    if (onStatusChange) onStatusChange({ type: 'error', message: "Camera Busy" });
                } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    setStatus('Camera Permission Denied');
                    onViolation("Webcam access denied");
                    if (onStatusChange) onStatusChange({ type: 'error', message: "Perm. Denied" });
                } else {
                    setStatus('Camera Error');
                    onViolation("Could not access webcam");
                    if (onStatusChange) onStatusChange({ type: 'error', message: "Cam Error" });
                }
            });
    };

    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        if (isMonitoring && modelsLoaded) {
            intervalId = setInterval(async () => {
                if (videoRef.current && videoRef.current.readyState === 4) {
                    try {
                        const detections = await faceapi.detectAllFaces(
                            videoRef.current,
                            new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.5 })
                        ).withFaceLandmarks();

                        setFaceCount(detections.length);

                        // 1. Face Count Analysis
                        if (detections.length === 0) {
                            noFaceBuffer.current++;
                            if (noFaceBuffer.current > 6) { // ~7 seconds of face absence
                                handleViolation("Face Absence Detected");
                                noFaceBuffer.current = 0;
                            }
                        } else if (detections.length > 1) {
                            multiFaceBuffer.current++;
                            if (multiFaceBuffer.current > 2) {
                                handleViolation("Multiple Faces Detected");
                                multiFaceBuffer.current = 0;
                            }
                        } else {
                            // Reset count buffers if one face is detected
                            noFaceBuffer.current = 0;
                            multiFaceBuffer.current = 0;

                            // 2. Behavioral Analysis (Head Movement/Pose)
                            const face = detections[0];
                            const landmarks = face.landmarks;
                            const jaw = landmarks.getJawOutline(); // index 8 is chin
                            const nose = landmarks.getNose(); // index 0-8
                            const leftEye = landmarks.getLeftEye();
                            const rightEye = landmarks.getRightEye();

                            // Calculate distances for Yaw (Left/Right)
                            const leftSideDist = Math.abs(nose[0].x - leftEye[0].x);
                            const rightSideDist = Math.abs(rightEye[3].x - nose[0].x);
                            // Avoid division by zero
                            const yawRatio = rightSideDist > 0 ? leftSideDist / rightSideDist : 1;

                            // Calculate Pitch (Up/Down) - relative distance from nose tip to chin vs nose bridge
                            const noseBridgeToTip = Math.abs(nose[6].y - nose[0].y);
                            const tipToChin = Math.abs(jaw[8].y - nose[6].y);
                            const pitchRatio = tipToChin / (noseBridgeToTip || 1);

                            // Thresholds for abnormal movements
                            // Tuned thresholds: 
                            // Yaw: > 2.5 (Looking Right), < 0.4 (Looking Left)
                            // Pitch: < 1.0 (Looking Up), > 4.5 (Looking Down)
                            if (yawRatio > 2.5 || yawRatio < 0.4) {
                                movementBuffer.current++;
                                if (movementBuffer.current > 3) {
                                    handleViolation("Looking Left/Right too much");
                                    movementBuffer.current = 0;
                                }
                            } else if (pitchRatio < 1.0 || pitchRatio > 4.5) {
                                movementBuffer.current++;
                                if (movementBuffer.current > 3) {
                                    handleViolation("Abnormal Head Pitch (Looking Up/Down)");
                                    movementBuffer.current = 0;
                                }
                            } else {
                                // Face is properly oriented
                                movementBuffer.current = Math.max(0, movementBuffer.current - 1);
                            }

                            // 3. Draw debug info (Optional: visual confirmation for testing)
                            if (canvasRef.current && videoRef.current) {
                                const displaySize = { width: videoRef.current.clientWidth, height: videoRef.current.clientHeight };
                                faceapi.matchDimensions(canvasRef.current, displaySize);
                                const resizedDetections = faceapi.resizeResults(detections, displaySize);
                                const ctx = canvasRef.current.getContext('2d');
                                if (ctx) {
                                    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                                }
                            }
                        }

                        // Report Status to Parent
                        if (onStatusChange) {
                            if (detections.length === 1) {
                                onStatusChange({ type: 'ok', message: "Face OK" });
                            } else if (detections.length === 0) {
                                onStatusChange({ type: 'error', message: "No Face Detected" });
                            } else {
                                onStatusChange({ type: 'warning', message: "Multiple Faces" });
                            }
                        }

                        // Update Active Violations tracking for Count
                        if (detections.length === 1) {
                            activeViolations.current.delete("Face Absence Detected");
                            activeViolations.current.delete("Multiple Faces Detected");
                        } else if (detections.length === 0) {
                            activeViolations.current.delete("Multiple Faces Detected");
                        } else if (detections.length > 1) {
                            activeViolations.current.delete("Face Absence Detected");
                        }

                    } catch (err) {
                        console.error("Detections error:", err);
                        if (onStatusChange) onStatusChange({ type: 'error', message: "AI Error" });
                    }
                } else if (videoRef.current && isMonitoring) {
                    // Check if stream is actually active
                    const stream = videoRef.current.srcObject as MediaStream;
                    const isTrackActive = stream?.getVideoTracks().some(t => t.readyState === 'live' && t.enabled);

                    if (!isTrackActive) {
                        if (onStatusChange) onStatusChange({ type: 'error', message: "Camera Off" });

                        handleViolation("Camera Disconnected");
                        activeViolations.current.add("Camera Disconnected");

                    } else if (isTrackActive) {
                        activeViolations.current.delete("Camera Disconnected");
                    }
                }


            }, 1000);
        }

        return () => clearInterval(intervalId);
    }, [isMonitoring, modelsLoaded]); // Removed lastViolationTime to prevent interval reset

    const handleViolation = (reason: string) => {
        const now = Date.now();
        const isRecurrent = activeViolations.current.has(reason);
        // Standard debounce for new things: 3s
        // Recurring interval for persistent things: 7s
        const REPEATED_INTERVAL = 7000;

        if (!isRecurrent) {
            // New violation: check standard debounce against global timer
            if (now - lastViolationTime > VIOLATION_DEBOUNCE) {
                setLastViolationTime(now);
                activeViolations.current.add(reason);
                onViolation(reason);
            }
        } else {
            // Existing active violation: check simplified recurring timer
            if (now - lastViolationTime > REPEATED_INTERVAL) {
                setLastViolationTime(now);
                // It's already in the set, just re-trigger
                onViolation(reason);
            }
        }
    };

    return (
        <Card className="bg-[#111827] border-gray-800 p-4 mt-4 overflow-hidden relative group shadow-2xl">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Camera className={`w-5 h-5 ${isMonitoring ? 'text-green-500' : 'text-gray-500'}`} />
                        {isMonitoring && (
                            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full animate-ping" />
                        )}
                    </div>
                    <span className="text-xs font-bold text-gray-300 uppercase tracking-widest">Live Proctoring</span>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${faceCount === 1 ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400 scale-105 shadow-lg'
                    }`}>
                    {faceCount === 1 ? <Shield className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    {faceCount === 1 ? 'Authorized' : faceCount === 0 ? 'No Face' : 'Unauthorized'}
                </div>
            </div>

            <div className="relative aspect-video rounded-xl bg-black overflow-hidden border border-gray-800 shadow-inner group-hover:border-blue-500/30 transition-colors duration-500">
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover transition-all duration-500 brightness-105 contrast-105"
                />
                <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-40" />

                {!isMonitoring && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900/90 backdrop-blur-md z-10">
                        <div className="text-center">
                            <Eye className="w-10 h-10 text-blue-500 mx-auto mb-2 animate-pulse" />
                            <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Initializing AI...</p>
                        </div>
                    </div>
                )}

                {faceCount !== 1 && isMonitoring && (
                    <div className="absolute top-3 left-3 right-3 flex justify-center">
                        <div className="bg-red-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 border border-red-400/50 shadow-2xl animate-bounce">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Security Alert: Face Check Failed
                        </div>
                    </div>
                )}

                {/* Scanning Effect */}
                {isMonitoring && faceCount === 1 && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                        <div className="w-full h-[2px] bg-green-500/20 absolute top-0 left-0 animate-scan pointer-events-none" />
                    </div>
                )}
            </div>

            <div className="mt-4 space-y-2">
                <div className="flex justify-between text-[11px] font-bold uppercase tracking-tighter">
                    <span className="text-gray-500">AI Core Engine</span>
                    <span className={`${status === 'Ready' ? 'text-green-400' : 'text-orange-400'}`}>{status}</span>
                </div>
                <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden border border-gray-700 shadow-inner">
                    <div
                        className={`h-full transition-all duration-700 ease-out shadow-lg ${faceCount === 1 ? 'w-full bg-green-500' :
                            faceCount === 0 ? 'w-1/3 bg-red-500' : 'w-2/3 bg-orange-500'
                            }`}
                    />
                </div>
            </div>

            <div className={`mt-4 flex items-start gap-2.5 px-3 py-3 rounded-xl border transition-all ${faceCount === 1 ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20'
                }`}>
                <Info className={`w-4 h-4 mt-0.5 ${faceCount === 1 ? 'text-green-400' : 'text-red-400'}`} />
                <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
                    {faceCount === 1
                        ? "AI Monitoring active. Ensure you are in a well-lit area and facing the camera."
                        : "Violation Warning: Please ensure only one face is visible and clearly lit."}
                </p>
            </div>
        </Card>
    );
};


export default FaceMonitor;
