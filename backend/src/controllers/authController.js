// ══════════════════════════════════════════════
// ClauseIQ — src/controllers/authController.js
// ══════════════════════════════════════════════

import * as authService from '../services/authService.js';
import UserModel from '../models/User.js';
import { ok, created } from '../utils/apiResponse.js';

export const register = async (req, res) => {
  const result = await authService.register(req.body);
  created(res, result);
};

export const login = async (req, res) => {
  const result = await authService.login(req.body);
  ok(res, result);
};

export const refresh = async (req, res) => {
  const { refreshToken } = req.body;
  const tokens = await authService.refreshAccessToken(refreshToken);
  ok(res, tokens);
};

export const logout = async (req, res) => {
  const { refreshToken } = req.body;
  await authService.logout(refreshToken);
  ok(res, { message: 'Logged out successfully.' });
};

export const me = async (req, res) => {
  const user = await UserModel.findById(req.user.id);
  ok(res, user);
};

export const updateProfile = async (req, res) => {
  const { name, organisation, job_title } = req.body;
  const user = await UserModel.updateProfile(req.user.id, { name, organisation, job_title });
  ok(res, user);
};
