const { expressjwt: expjwt } = require('express-jwt');
const { Token } = require('../models/token');

async function isRevoked(req, token) {
    if (!token?.payload) {
        return true; // If no payload, revoke
    }

    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return true;
    }

    const accessToken = authHeader.replace('Bearer', '').trim();
    const tokenDoc = await Token.findOne({ accessToken });

    if (!tokenDoc) {
        return true; // Token not found, revoke
    }

    const adminRouteRegex = /^\/api\/v1\/admin\//i;
    const adminFault = !token.payload.isAdmin && adminRouteRegex.test(req.originalUrl);

    return adminFault; // If user is not admin and tries to access admin route, revoke
}

function authjwt() {
    const API = process.env.API_URL;
    return expjwt({
        secret: process.env.ACCESS_TOkEN_SECRET,
        algorithms: ['HS256'],
        isRevoked: isRevoked,
    }).unless({
        path: [
            `${API}/login`,
            `${API}/login/`,
            `${API}/register`,
            `${API}/register/`,
            `${API}/forgot-password`,
            `${API}/forgot-password/`,
            `${API}/verify-otp`,
            `${API}/verify-otp/`,
            `${API}/reset-password`,
            `${API}/reset-password/`,
        ],
    });
}

module.exports = authjwt;
