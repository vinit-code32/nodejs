let {
  createLogger,
  addColors,
  format: { colorize, combine, errors, timestamp, simple, splat, json },
  transports: { Console, File },
} = require("winston");
addColors({
  error: "bold red",
  warn: "yellow underline",
  info: "blue italic",
  debug: "blue italic",
});
let logger = createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(timestamp(), errors({ stack: true }), splat(), json()),
  defaultMeta: { service: "user" },
  transports: [
    new Console({
      format: combine(colorize({ all: true }), simple()),
    }),
    new File({ filename: "error.log", level: "error" }),
    new File({ filename: "console.log" }),
  ],
});

module.exports = logger;
