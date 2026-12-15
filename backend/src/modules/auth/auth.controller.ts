import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service.js";
import { RbacService } from "../rcba/rbac.service.js";

export class AuthController {

	static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			const { email, password } = res.locals.authUser;
			if (!email || !password) {
				res.status(400).json({ message: "Email and Password are required" });
				return;
			}

			const user = await AuthService.validateCredentials(email, password);
			if (!user) {
				res.status(401).json({ message: "Non valid credentials 1" });
				return;
			}

			const token = await AuthService.generateToken(user.id);

			res.status(200).json({ message: "Auth OK", token, tokenType: "Bearer", expiresIn: 3600 });
		} catch (error) {
			res.status(500).json({
				message: error,
			});
		}
	}

	static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			const { email, password } = res.locals.authUser;
			const name = req.body.name;

			if (!name || !email || !password) {
				res.status(400).json({ message: "Name, Email and Password are required" });
				return;
			}
			//console.log("Registering user 1:", { name, email, password });
			const user = await AuthService.register(name, email, password);
			//console.log("Registering user 2:", { name, email, password });
			const token = await AuthService.generateToken(user.id);
			//console.log("Registering user 3:", { name, email, password });
			res.status(200).json({ message: "Auth OK", token, tokenType: "Bearer", expiresIn: 3600 });
		} catch (error) {
			res.status(500).json({
				message: error,
			});
		}
	}

	/**
	 * GET /api/auth/me: current user with roles and permissions. The frontend uses it to show only what each
	 * role can do; routes still check permissions with `authorize`.
	 */
	static async me(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			const user = await RbacService.getUserPermissions(res.locals.authUser.user.id);
			if (!user) {
				res.status(401).json({ message: "User not found" });
				return;
			}

			const roles = user.roles ?? [];
			const permissions = [...new Set(roles.flatMap(role => (role.permissions ?? []).map(permission => permission.code)))];

			res.status(200).json({
				id: user.id,
				name: user.name,
				email: user.email,
				roles: roles.map(role => role.name),
				permissions,
			});
		} catch (error) {
			next(error);
		}
	}
}
