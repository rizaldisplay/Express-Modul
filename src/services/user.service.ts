import { User } from '@prisma/client';
import db from '../utils/db.client';

// Logika untuk menemukan pengguna berdasarkan email
export const findUserByEmail = async (email: string): Promise<User | null> => {
  return db.user.findUnique({
    where: { email: email },
  });
};

// Logika untuk menemukan pengguna berdasarkan token
export const findUserByToken = async (token: string): Promise<User | null> => {
  return db.user.findFirst({
    where: { verificationToken: token },
  });
};

// Logika untuk membuat pengguna baru
export const createUser = async (
  data: Pick<User, 'email' | 'passwordHash' | 'verificationToken'>
): Promise<User> => {
  return db.user.create({
    data: {
      email: data.email,
      passwordHash: data.passwordHash,
      verificationToken: data.verificationToken,
    },
  });
};

// Logika untuk mengupdate pengguna
export const updateUser = async (id: string, data: Partial<User>): Promise<User> => {
  return db.user.update({
    where: { id: id },
    data: data,
  });
};