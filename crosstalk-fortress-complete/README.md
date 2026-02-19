# 🛡️ Crosstalk Fortress v7.0

## Quantum Circuit Security Platform

Protect your quantum computations from crosstalk attacks on shared cloud hardware.

![Version](https://img.shields.io/badge/version-7.0.0-blue)
![React](https://img.shields.io/badge/React-18.2-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Node.js 18+ installed ([Download](https://nodejs.org/))
- VS Code ([Download](https://code.visualstudio.com/))

### Setup

```bash
# 1. Open terminal in VS Code (Ctrl+`)

# 2. Navigate to project folder
cd crosstalk-fortress-complete

# 3. Install dependencies
npm install

# 4. Start development server
npm start

# 5. Open http://localhost:3000 in your browser
```

That's it! The app should now be running.

---

## 📁 Project Structure

```
crosstalk-fortress-complete/
│
├── 📄 package.json          # Dependencies & scripts
├── 📄 tsconfig.json         # TypeScript configuration
│
├── 📁 public/
│   └── index.html           # HTML template
│
├── 📁 src/
│   ├── index.tsx            # Entry point
│   ├── App.tsx              # Main application component
│   │
│   ├── 📁 components/       # Reusable UI components
│   │   └── UIComponents.tsx
│   │
│   ├── 📁 services/         # Business logic
│   │   └── QuantumSecurityEngine.ts
│   │
│   ├── 📁 styles/           # Styling
│   │   └── theme.ts
│   │
│   └── 📁 types/            # TypeScript definitions
│       └── index.ts
│
└── 📁 docs/
    └── CONCEPTS.md          # Learning guide
```

---

## ✨ Features

### 🔍 **Security Scanning**
- Parse QASM 2.0 circuits
- Calculate risk scores (0-100)
- Identify vulnerable qubits
- Estimate information leakage

### 🛡️ **Protection Levels**
| Level | Reduction | Features |
|-------|-----------|----------|
| None | 0% | No protection |
| Minimal | 25% | Barriers only |
| Standard | 60% | DD + Barriers + Monitoring |
| Maximum | 85% | Full protection suite |
| Fortress | 95% | Maximum + Hardware isolation |

### ⚔️ **Attack Simulation**
- Correlation attacks
- Timing attacks
- Probe attacks
- Fingerprinting
- Replay attacks

### 📤 **Code Export**
- Generate protected Qiskit code
- Copy to clipboard
- Download as .py file

### 📊 **Visualizations**
- Risk score progress ring
- Qubit vulnerability chart
- Gate distribution pie chart
- Attack surface radar
- Compliance dashboard

---

## 🎯 Usage

### 1. Enter Your Circuit

```qasm
// Example: Bell State
h q[0]
cx q[0], q[1]
measure q[0]
measure q[1]
```

### 2. Click "Analyze Security"

The tool will:
- Parse your circuit
- Calculate vulnerabilities
- Generate recommendations

### 3. Select Protection Level

Choose based on your needs:
- **Research**: Minimal or Standard
- **Financial**: Maximum
- **Government/Healthcare**: Fortress

### 4. Export Protected Code

Download a complete Python file ready to run on IBM Quantum.

---

## 🔧 VS Code Setup

### Recommended Extensions

Install these for the best experience:

1. **ES7+ React/Redux/React-Native snippets**
   - ID: `dsznajder.es7-react-js-snippets`

2. **Prettier - Code formatter**
   - ID: `esbenp.prettier-vscode`

3. **TypeScript Importer**
   - ID: `pmneo.tsimporter`

4. **Auto Rename Tag**
   - ID: `formulahendry.auto-rename-tag`

### VS Code Settings

Add to `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.preferences.importModuleSpecifier": "relative"
}
```

---

## 📚 Learning Path

### Beginner
1. Read `docs/CONCEPTS.md` - Understand the physics
2. Run the app and try example circuits
3. Look at `src/App.tsx` - See how React works

### Intermediate
4. Study `src/services/QuantumSecurityEngine.ts` - Core logic
5. Modify vulnerability scores
6. Add a new example circuit

### Advanced
7. Add a new protection method
8. Create a new attack type
9. Connect to real IBM Quantum API

---

## 🚢 Deployment

### Vercel (Fastest)
```bash
npm i -g vercel
vercel --prod
```

### Netlify
```bash
npm run build
npx netlify deploy --prod --dir=build
```

### Docker
```bash
docker build -t crosstalk-fortress .
docker run -p 3000:80 crosstalk-fortress
```

---

## 🧪 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm test` | Run tests |
| `npm run eject` | Eject from CRA |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📄 License

MIT License - feel free to use for any purpose.

---

## 👤 Author

**Ranga Hemanth Venkata**

Building the future of quantum security.

---

## 🙏 Acknowledgments

- IBM Quantum for hardware specifications
- Qiskit team for protection techniques
- React and Recharts communities
