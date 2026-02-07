# TapMap - BJJ Progression Tracker

TapMap is a modern web application designed to help Brazilian Jiu-Jitsu practitioners visualize their game, track progress, and structure their training. By mapping techniques as nodes in a graph and analyzing training data, TapMap provides unique insights into your grappling style.

## 🚀 Features

### 🧠 Visual Game Mapping

- **Interactive Graph**: Map out your techniques (positions, submissions, takedowns, sweeps) and connect them to visualize your flow.
- **Node Management**: Add, edit, and organize techniques with ease.

### 📊 Attribute Mastery & Dashboard

- **Radar Chart Analysis**: Visualize your "Grappling DNA" across key attributes:
  - Wrestling / Takedowns
  - Guard Game
  - Top Game / Passing
  - Submissions
  - Leg Locks
- **Lifetime Stats**: Track total training time, session counts, and current streak.

### 🥋 Train Tab

A consolidated hub for your daily training needs:

- **AI Coach**: Generate drills and get technical cues powered by AI.
- **Journal**: Log your sessions, specifying duration, type (Gi/No-Gi), and main focus area to feed your Attribute Mastery stats.

### 🎨 Modern UI/UX

- **Dark Mode**: Fully supported dark mode for late-night review.
- **Responsive Design**: Works on desktop and mobile.

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + `clsx`
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) (with persistence)
- **Visualization**: [ReactFlow / XYFlow](https://reactflow.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Backend/Auth**: [Supabase](https://supabase.com/) (Integration ready)

## 🏁 Getting Started

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/kripe00/tapMap.git
    cd tapMap
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Run the development server:**

    ```bash
    npm run dev
    ```

4.  **Open in Browser:**
    Navigate to [http://localhost:3000](http://localhost:3000) to see the app.

## 🤝 Contributing

This project is currently defined as a personal portfolio project. Suggestions and feedback are welcome!

## 📄 License

[MIT](LICENSE)
