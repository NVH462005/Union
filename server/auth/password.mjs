
import {
    randomBytes,
    scryptSync,
    timingSafeEqual
} from 'node:crypto';

// Bam mat khau
export function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');

    const hash = scryptSync(
        password,
        salt,
        64
    ).toString('hex');

    return `${salt}:${hash}`;
}

// Kiem tra mat khau
export function verifyPassword(password, storedHash) {
    if (
        typeof password !== 'string' ||
        typeof storedHash !== 'string' ||
        !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(storedHash)
    ) {
        return false;
    }

    const [salt, hash] = storedHash.split(':');

    const inputHash = scryptSync(
        password,
        salt,
        64
    );

    const savedHash = Buffer.from(hash, 'hex');

    return timingSafeEqual(inputHash, savedHash);
}
