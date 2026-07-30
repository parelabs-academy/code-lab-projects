import type { Request, Response, NextFunction } from "express";
import * as authService from "@/services/auth.service";
import type { RegisterInput, LoginInput, RefreshInput } from "@/schemas/auth.schema";

export async function register(
  req: Request<object, object, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, name, password } = req.body;
    const { user, tokens } = await authService.register(email, name, password);

    res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: { user, ...tokens },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request<object, object, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;
    const { user, tokens } = await authService.login(email, password);

    res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: { user, ...tokens },
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(
  req: Request<object, object, RefreshInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { refreshToken } = req.body;
    const tokens = await authService.refreshTokens(refreshToken);

    res.status(200).json({
      success: true,
      message: "Token diperbarui",
      data: tokens,
    });
  } catch (err) {
    next(err);
  }
}

export async function me(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    res.status(200).json({
      success: true,
      data: { user: req.user },
    });
  } catch (err) {
    next(err);
  }
}
