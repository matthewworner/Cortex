# Contributing to The Cortex

Thank you for your interest in contributing to The Cortex! This document provides guidelines and instructions for contributing.

## 🎯 What is The Cortex?

The Cortex is a privacy-first personal intelligence system that reveals patterns across your digital life through cross-domain pattern recognition. It's designed to run locally on your machine, respecting your privacy while providing powerful insights.

## 🤝 How to Contribute

### Reporting Bugs

If you find a bug, please open an issue with:
- A clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Your environment (OS, Node version, etc.)
- Any relevant error messages or logs

### Suggesting Features

We welcome feature suggestions! Please open an issue with:
- A clear description of the feature
- Why it would be useful
- How it might work
- Any design considerations

### Code Contributions

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/your-feature-name`
3. **Make your changes**
4. **Write or update tests** as needed
5. **Ensure code quality**:
   - Run `npm run lint` to check for linting errors
   - Run `npm test` to ensure all tests pass
   - Follow the existing code style
6. **Commit your changes**: Use clear, descriptive commit messages
7. **Push to your fork**: `git push origin feature/your-feature-name`
8. **Open a Pull Request** with a clear description of your changes

## 📋 Development Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Create `.env.local` (see [docs/ENV_SETUP.md](./docs/ENV_SETUP.md) for required variables)
4. Run the development server: `npm run dev`
5. Run tests: `npm test`

## 🎨 Code Style

- Use TypeScript for all new code
- Follow the existing code style and patterns
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions focused and small
- Write tests for new features

## 🔒 Privacy & Security

- **Never commit sensitive data**: Credentials, API keys, personal information
- **Respect user privacy**: All data processing should be local by default
- **Follow security best practices**: Validate inputs, sanitize outputs, use secure defaults

## 📚 Documentation

- Update README.md if you add new features
- Add inline comments for complex logic
- Update relevant documentation files in `/docs`
- Keep examples up to date

## 🧪 Testing

- Write tests for new features
- Ensure existing tests still pass
- Test edge cases and error conditions
- Test on different platforms if possible

## 📝 Commit Messages

Use clear, descriptive commit messages:
- Start with a verb (Add, Fix, Update, Remove, etc.)
- Be specific about what changed
- Reference issue numbers if applicable

Examples:
- `Add Bear Notes integration`
- `Fix iCloud calendar timezone handling`
- `Update README with setup instructions`

## 🚀 Pull Request Process

1. Ensure your code follows the project's style guidelines
2. Update documentation as needed
3. Add tests for new functionality
4. Ensure all tests pass
5. Request review from maintainers
6. Address any feedback

## ❓ Questions?

If you have questions about contributing, feel free to:
- Open an issue with the `question` label
- Check existing documentation in `/docs`
- Review existing code for examples

Thank you for contributing to The Cortex! 🎉
