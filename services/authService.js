import bcrypt from 'bcrypt';
import { Ok, Err } from '../result.js';
import * as usersRepository from '../repositories/usersRepository.js';
import { toUserDto } from '../dtos/userDto.js';

export const signup = async ({ email, password }) => {
  const trimmedEmail = (email || '').trim().toLowerCase();
  if (!trimmedEmail || !password) {
    return Err({ status: 400, message: 'email and password are required' });
  }

  if (password.length < 8) {
    return Err({ status: 400, message: 'password must be at least 8 characters' });
  }

  const existing = await usersRepository.findByEmail(trimmedEmail);
  if (existing) return Err({ status: 409, message: 'that email is already registered' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await usersRepository.create({ email: trimmedEmail, passwordHash });
  return Ok(toUserDto(user));
};

export const login = async ({ email, password }) => {
  const user = await usersRepository.findByEmail((email || '').trim().toLowerCase());
  if (!user) return Err({ status: 401, message: 'incorrect email or password' });

  const matches = await bcrypt.compare(password || '', user.passwordHash);
  if (!matches) return Err({ status: 401, message: 'incorrect email or password' });

  return Ok(toUserDto(user));
};
