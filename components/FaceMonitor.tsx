"use client"

import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';
import { AlertTriangle, Camera, CheckCircle, Eye, Shield, Info, Mic } from 'lucide-react';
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
    const [cameraOffStartTime, setCameraOffStartTime] = useState<number | null>(null);

    // Buffers to prevent flickering detections
    const noFaceBuffer = useRef(0);
    const multiFaceBuffer = useRef(0);

    const activeViolations = useRef<Set<string>>(new Set());

    // Audio State
    const [audioActive, setAudioActive] = useState(false);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const audioStreamRef = useRef<MediaStream | null>(null);
    const noiseBuffer = useRef(0);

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

    // ------------------ Audio Monitoring ------------------
    useEffect(() => {
        const initAudio = async () => {
            try {
                // Request mic permission
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                audioStreamRef.current = stream;
                setAudioActive(true);

                const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                const audioCtx = new AudioContextClass();
                audioContextRef.current = audioCtx;

                const analyser = audioCtx.createAnalyser();
                analyser.fftSize = 256;
                analyserRef.current = analyser;

                const source = audioCtx.createMediaStreamSource(stream);
                source.connect(analyser);

                const checkAudio = () => {
                    if (!analyserRef.current || !isMonitoring) {
                        requestAnimationFrame(checkAudio);
                        return;
                    }

                    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
                    analyserRef.current.getByteFrequencyData(dataArray);

                    // Calculate average volume
                    const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;

                    // Threshold: Adjust based on testing, but > 30 is usually significant noise
                    if (average > 30) {
                        noiseBuffer.current++;
                        // Require sustained noise (approx 2 seconds @ 60fps)
                        if (noiseBuffer.current > 120) {
                            handleViolation("Multiple Voices / Audio Violation Detected");
                            if (onStatusChange) onStatusChange({ type: 'warning', message: "High Noise" });
                            // Reset buffer slightly to avoid spamming too fast, handled by debounce anyway
                            noiseBuffer.current = 100;
                        }
                    } else {
                        noiseBuffer.current = Math.max(0, noiseBuffer.current - 1);
                    }

                    requestAnimationFrame(checkAudio);
                };

                checkAudio();

            } catch (err) {
                console.error("Audio monitoring failed:", err);
                onViolation("Audio access denied or failed");
            }
        };

        if (isMonitoring) {
            initAudio();
        }

        return () => {
            if (audioStreamRef.current) {
                audioStreamRef.current.getTracks().forEach(track => track.stop());
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, [isMonitoring]);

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
                    setCameraOffStartTime(null);
                } else {
                    stream.getTracks().forEach(track => track.stop());
                }
            })
            .catch((err) => {
                console.error("Error starting webcam:", err);
                if (err.name === 'NotReadableError') {
                    setStatus('Camera Busy');
                    setCameraOffStartTime(Date.now());
                    onViolation("Camera is in use by another application");
                    if (onStatusChange) onStatusChange({ type: 'error', message: "Camera Busy" });
                } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    setStatus('Camera Permission Denied');
                    setCameraOffStartTime(Date.now());
                    onViolation("Webcam access denied");
                    if (onStatusChange) onStatusChange({ type: 'error', message: "Perm. Denied" });
                } else {
                    setStatus('Camera Error');
                    setCameraOffStartTime(Date.now());
                    onViolation("Could not access webcam");
                    if (onStatusChange) onStatusChange({ type: 'error', message: "Cam Error" });
                }
            });
    };

    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        if (modelsLoaded) {
            intervalId = setInterval(async () => {
                // Check Camera Status first
                let isCameraEffective = false;
                if (videoRef.current && videoRef.current.srcObject) {
                    const stream = videoRef.current.srcObject as MediaStream;
                    const isTrackActive = stream.getVideoTracks().some(t => t.readyState === 'live' && t.enabled);
                    if (isTrackActive) isCameraEffective = true;
                }

                if (!isCameraEffective) {
                    if (!cameraOffStartTime) setCameraOffStartTime(Date.now());

                    if (cameraOffStartTime && (Date.now() - cameraOffStartTime > 5000)) {
                        if (onStatusChange) onStatusChange({ type: 'error', message: "Camera Off" });
                        handleViolation("Critical: Camera disconnected");
                    } else {
                        if (onStatusChange) onStatusChange({ type: 'warning', message: "Check Camera" });
                    }

                    if (isMonitoring) setIsMonitoring(false);
                    return;
                } else {
                    if (cameraOffStartTime) setCameraOffStartTime(null);
                    if (!isMonitoring) setIsMonitoring(true);
                }


                if (videoRef.current && videoRef.current.readyState === 4) {
                    try {
                        const detections = await faceapi.detectAllFaces(
                            videoRef.current,
                            new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.5 })
                        ).withFaceLandmarks();

                        setFaceCount(detections.length);

                        if (detections.length === 0) {
                            noFaceBuffer.current++;
                            if (noFaceBuffer.current > 10) { // ~2 seconds buffer
                                handleViolation("Face Absence Detected");
                                if (onStatusChange) onStatusChange({ type: 'error', message: "No Face" });
                            }
                        } else if (detections.length > 1) {
                            multiFaceBuffer.current++;
                            if (multiFaceBuffer.current > 3) { // ~0.6 seconds buffer
                                handleViolation("Multiple Faces Detected");
                                if (onStatusChange) onStatusChange({ type: 'warning', message: "Multiple Faces" });
                            }
                        } else {
                            noFaceBuffer.current = 0;
                            multiFaceBuffer.current = 0;

                            if (onStatusChange) onStatusChange({ type: 'ok', message: "Face OK" });

                            if (canvasRef.current && videoRef.current) {
                                const displaySize = { width: videoRef.current.clientWidth, height: videoRef.current.clientHeight };
                                faceapi.matchDimensions(canvasRef.current, displaySize);
                                const ctx = canvasRef.current.getContext('2d');
                                if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                                // faceapi.draw.drawDetections(canvasRef.current, faceapi.resizeResults(detections, displaySize));
                            }
                        }

                    } catch (err) {
                        console.error("Detections error:", err);
                        if (onStatusChange) onStatusChange({ type: 'error', message: "AI Error" });
                    }
                }

            }, 200);
        }

        return () => clearInterval(intervalId);
    }, [isMonitoring, modelsLoaded, cameraOffStartTime]);

    const handleViolation = (reason: string) => {
        const now = Date.now();
        const isRecurrent = activeViolations.current.has(reason);
        const REPEATED_INTERVAL = 7000;

        if (!isRecurrent) {
            if (now - lastViolationTime > VIOLATION_DEBOUNCE) {
                setLastViolationTime(now);
                activeViolations.current.add(reason);
                onViolation(reason);
            }
        } else {
            if (now - lastViolationTime > REPEATED_INTERVAL) {
                setLastViolationTime(now);
                onViolation(reason);
            }
        }
    };

    return (
        <>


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
                    <div className="flex items-center gap-2">
                        <Mic className={`w-4 h-4 ${audioActive ? 'text-green-500 animate-pulse' : 'text-gray-600'}`} />
                        {audioActive && <span className="text-[10px] text-gray-500 font-mono">MIC ON</span>}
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
                                Security Alert: {faceCount === 0 ? "Face Not Found" : "Multiple Faces"}
                            </div>
                        </div>
                    )}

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
        </>
    );
};

export default FaceMonitor;
