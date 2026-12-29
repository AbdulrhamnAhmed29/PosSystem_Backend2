export class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = "Error";
    this.statusCode = statusCode;
  }
}
