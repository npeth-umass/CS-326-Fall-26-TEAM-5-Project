import { jest } from "@jest/globals";

jest.unstable_mockModule("../repositories/usersRepository.js", () => ({
  findByEmail: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
}));

jest.unstable_mockModule("bcrypt", () => ({
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));

const { signup, login } = await import("../services/authService.js");
const { findByEmail, create } = await import("../repositories/usersRepository.js");
const bcrypt = (await import("bcrypt")).default;

const userId = "6650f1c2a1b2c3d4e5f60001";
const savedUser = {
  _id: userId,
  email: "a@example.com",
  passwordHash: "hashed",
};

beforeEach(() => {
  jest.resetAllMocks();
});

describe("signup", () => {
  test("returns 400 when email is missing", async () => {
    const result = await signup({ email: "", password: "password123" });
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(400);
  });

  test("returns 400 when password is missing", async () => {
    const result = await signup({ email: "a@example.com", password: "" });
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(400);
  });

  test("returns 400 when password is shorter than 8 characters", async () => {
    const result = await signup({ email: "a@example.com", password: "short" });
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  test("returns 409 when the email is already registered", async () => {
    findByEmail.mockResolvedValue(savedUser);
    const result = await signup({ email: "a@example.com", password: "password123" });
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(409);
    expect(create).not.toHaveBeenCalled();
  });

  test("creates the user with a hashed password and a lowercase email", async () => {
    findByEmail.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue("hashed");
    create.mockResolvedValue(savedUser);

    const result = await signup({ email: "  A@Example.com ", password: "password123" });

    expect(result.ok).toBe(true);
    expect(result.value).toEqual({ id: userId, email: "a@example.com" });
    expect(create).toHaveBeenCalledWith({ email: "a@example.com", passwordHash: "hashed" });
  });
});

describe("login", () => {
  test("returns 401 when the email is not registered", async () => {
    findByEmail.mockResolvedValue(null);
    const result = await login({ email: "nobody@example.com", password: "password123" });
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(401);
  });

  test("returns 401 when the password is wrong", async () => {
    findByEmail.mockResolvedValue(savedUser);
    bcrypt.compare.mockResolvedValue(false);
    const result = await login({ email: "a@example.com", password: "wrongpass" });
    expect(result.ok).toBe(false);
    expect(result.error.status).toBe(401);
  });

  test("returns the user when the password is right", async () => {
    findByEmail.mockResolvedValue(savedUser);
    bcrypt.compare.mockResolvedValue(true);
    const result = await login({ email: "a@example.com", password: "password123" });
    expect(result.ok).toBe(true);
    expect(result.value).toEqual({ id: userId, email: "a@example.com" });
  });
});
