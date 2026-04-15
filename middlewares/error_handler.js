const jwt = require('jsonwebtoken');
const { Token } = require('../models/token');
const { token } = require('morgan');
const { User } = require('../models/user');

async function errorHandler(error, req, res, next) {
    if (error.name === 'UnauthorizedError') {
        if (!error.message.includes('jwt expired')) {
            return res.status(error.status).json({ type: error.name, message: error.message });
        }
        try {
            const tokenHeader = req.get('Authorization');

            if (!tokenHeader) {
                return res.status(401).json({ type: 'Unauthorized', message: 'No authorization token was found' });
            }

            const authToken = tokenHeader.split(' ')[1];  // Extract token from header

            if (!authToken) {
                return res.status(401).json({ type: 'Unauthorized', message: 'Token not found in Authorization header' });
            }

            // Log the incoming token for debugging
            console.log('Incoming token:', authToken);

            // Find the token in the database using the extracted authToken
            const token = await Token.findOne({ accessToken: authToken, refreshToken: { $exists: true } });

            if (!token) {
                console.log('Token not found in the database. Token:', authToken); // Log token if not found
                return res.status(401).json({ type: 'Unauthorized', message: 'Token does not exist in database' });
            }

            // Log the token found in the database
            console.log('Token found in database:', token);

            // Decode and verify the refreshToken
            const userData = jwt.verify(token.refreshToken, process.env.REFRESH_TOKEN_SECRET);

            const user = await User.findById(userData.id);
            if (!user) {
                return res.status(400).json({ message: 'Invalid user' });
            }

            const newAccessToken = jwt.sign(
                { id: user.id, isAdmin: user.isAdmin },
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: '24h' }
            );

            // Update authorization header with the new access token
            req.headers['authorization'] = `Bearer ${newAccessToken}`;
            await Token.updateOne({ _id: token.id }, { accessToken: newAccessToken }).exec();

            res.set('Authorization', `Bearer ${newAccessToken}`);
            return next();

        } catch (refreshError) {
            return res.status(401).json({ type: 'Unauthorized', message: refreshError.message });
        }
    }

    // If it's another kind of error
    return res.status(404).json({ type: error.name, message: error.message });
}

module.exports = errorHandler;
