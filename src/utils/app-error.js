class AppError extends Error {
  constructor(statusCode, mensagem) {
    super(mensagem);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
