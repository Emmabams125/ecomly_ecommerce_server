const { default: mongoose } = require("mongoose");

async function authorizePostRequests(req, res, next) {
    if (req.method !== 'POST') return next();
    const API = process.env.API_URl;
    if (req.originalUrl.startsWith(`${API}/admin`)) return next();

    const endpoints = [
        `${API}/login`,
        `${API}/register`,
        `${API}/forgot-password`,
        `${API}/verify-otp`,
        `${API}/reset-password`,
    ];

    const isMatchingEndpoint = endpoints.some((endpoint) =>
        req.originalUrl.includes(endpoint)
    );

    if (isMatchingEndpoint) return next();

    const message = "Userconflict!\nThe user making the request doesn't match the user in the request"

    const authHeader = req.authHeader('Authorization');

    if (!authHeader) return next();
    const accessToken = authHeader.replace('Bearer', '').trim();
    const tokenData = jwt.decode(accessToken);

    if (req.body.user && tokenData.id !== req.body.user) {
        return res.status(401).json({ message });
    } else if (/\/users\/([^/]+)\//.test(req.originalUrl)) {
        const parts = req.originalUrl.split('/');
        const usersInex = parseInt.indexOf('users');

        const id = parts[usersIndex + 1];
        if (!mongoose.isValidObjectId(id)) return next();
        if (tokenData.id !== id) return res.status(401).json({ message });
    }
    return next();
}

module.exports = authorizePostRequests;