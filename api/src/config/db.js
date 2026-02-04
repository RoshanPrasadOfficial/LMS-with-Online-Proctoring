require('dotenv').config();
const mysql=require('mysql2');

//create a connection pool(better for performance)
const pool=mysql.createPool({
    host:process.env.DB_HOST,
    user:process.env.DB_USER,
    password:process.env.DB_PASS,
    database:process.env.DB_NAME,
    port:process.env.DB_PORT || 3306,
    waitforconnecions:true,
    connectionLimit:10,
    queueLimit:0
});

//use promise-based version for async/await
const promisePool=pool.promise();

module.exports=promisePool;