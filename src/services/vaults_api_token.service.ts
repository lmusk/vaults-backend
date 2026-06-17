import jwt from 'jsonwebtoken';
import config from '../config/config';
import Crypto, { randomUUID } from 'crypto';

import { IUser, Vaults_AccessToken, Vaults_Credentials } from '../models';

interface TokenPayload {
    app_id: string;
    app_secret: string;
    exp?: number;
}

const JWT_SECRET = config.jwt.secret; // Store this in environment variables
const TOKEN_EXPIRY = 5 * 60; // 5 minutes in seconds

export const generateAccessToken_s = async (app_id: string, app_secret: string): Promise<{ token: string, expiresAt: Date } | null> => {
    try {

        const credential = await Vaults_Credentials.findOne({ app_id, app_secret })
        if (!credential) {
            return null
        }
        const expiresAt = new Date(Date.now() + TOKEN_EXPIRY * 1000);
        const token = jwt.sign(
            {
                app_id,
                app_secret,
                exp: Math.floor(expiresAt.getTime() / 1000)
            },
            JWT_SECRET
        );
        await Vaults_AccessToken.create({ app_id, token, expiresAt });
        return { token, expiresAt };
    } catch (error) {
        console.error('Error generating token: ------', error);
        return null;
    }

}

export const validateVaultsToken = async (token: string): Promise<{
    valid: boolean;
    app_id?: string;
    app_secret?: string;
    error?: string
}> => {
    try {
        const tokenData = await Vaults_AccessToken.findOne({ token });
        if (!tokenData) {
            return { valid: false, error: 'Access token not found' };
        }

        if (tokenData.expiresAt < new Date()) {
            await Vaults_AccessToken.deleteOne({ _id: tokenData._id })
            return { valid: false, error: 'Access token has expired' };
        }

        const decode = jwt.verify(token, JWT_SECRET) as TokenPayload;

        const credential = await Vaults_Credentials.findOne({
            app_id: decode.app_id,
            app_secret: decode.app_secret,
        })
        if (!credential) {
            return { valid: false, error: 'Invalid credentials' }
        }

        return {
            valid: true,
            app_id: decode.app_id,
            app_secret: decode.app_secret
        };
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return {
                valid: false,
                error: 'Token has expired'
            };
        }
        return {
            valid: false,
            error: 'Invalid token'
        };
    }
}

export const getVaultsKeys_s = async (email: string) => {
    return await Vaults_Credentials.find({ email: email })
};

export const createVaultKey_s = async (type: string, email: string) => {

    const existData = await Vaults_Credentials.find({type, email})
    if(existData.length > 0) {
        return null
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Create hash from email
    const hash = Crypto
        .createHash('sha256')
        .update(normalizedEmail + Date.now().toString())
        .digest('hex');

    // Take first 8 characters and add prefix
    const app_id = `app_${hash.substring(0, 8)}`;
    const app_secret = randomUUID()
    return await Vaults_Credentials.create({ email, app_id, app_secret, type })
};