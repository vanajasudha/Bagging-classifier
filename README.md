# Bagging Visualizer

An interactive web application for visualizing and understanding **Bagging (Bootstrap Aggregating)** ensemble learning algorithms. This platform allows you to explore how bagging improves model performance by comparing single decision trees with ensemble bagging classifiers.

## 🎯 Features

- **Interactive Visualization**: Compare single decision tree vs bagging classifier performance
- **Multiple Datasets**: Pre-loaded datasets including Diabetes, Heart Disease, and Breast Cancer
- **Custom Data Upload**: Upload your own CSV datasets for analysis
- **Parameter Tuning**: Adjust number of estimators, sample size ratio, and random state
- **Real-time Metrics**: View accuracy, confusion matrices, and detailed performance metrics
- **Visual Flowcharts**: Step-by-step visualization of the bagging process
- **Deep Dive Mode**: Interactive animations explaining bootstrap sampling and ensemble voting
- **Beautiful UI**: Modern, responsive design with gradient themes

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Plotly.js** - Data visualization
- **Chart.js** - Additional charts

### Backend
- **Flask** - Python web framework
- **scikit-learn** - Machine learning library
- **pandas** - Data manipulation
- **Flask-CORS** - Cross-origin resource sharing

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **Python** (v3.8 or higher)
- **npm** or **yarn** or **pnpm** or **bun**

## 📸 Screenshots

---

## 🏠 Home Page
![Home Page](./screenshots/home.png)

---

## 📥 Upload Section
![Upload Step 1](./screenshots/upload-u1.png)
![Upload Step 2](./screenshots/upload-u2.png)
![Upload Step 3](./screenshots/upload-u3.png)
![Upload Step 4](./screenshots/upload-u4.png)
![Upload Step 5](./screenshots/upload-u5.png)
![Upload Step 6](./screenshots/upload-u6.png)
![Upload Step 7](./screenshots/upload-u7.png)
![Upload Step 8](./screenshots/upload-u8.png)
![Upload Step 9](./screenshots/upload-u9.png)

---

## 🧪 Try It Yourself Section
![Try 1](./screenshots/try-it-for-yourself-u1.png)
![Try 2](./screenshots/try-u2.png)
![Try 3](./screenshots/try-u3.png)
![Try 4](./screenshots/try-u4.png)
![Try 5](./screenshots/try-u5.png)
![Try 6](./screenshots/try-u6.png)
![Try 7](./screenshots/try-u7.png)

---

## 🔍 Deep Dive Into Bagging
![Deep Dive U1](./screenshots/deep-dive-into-bagging-u1.png)
![Deep Dive U2](./screenshots/deep-dive-into-bagging-u2.png)
![Deep Dive U3](./screenshots/deep-dive-into-bagging-u3.png)
![Deep Dive U4](./screenshots/deep-dive-into-bagging-u4.png)
![Deep Dive U5](./screenshots/deep-dive-into-bagging-u5.png)
![Deep Dive U6](./screenshots/deep-dive-into-bagging-u6.png)
![Deep Dive U7](./screenshots/deep-dive-into-bagging-u7.png)
![Deep Dive U8](./screenshots/deep-dive-into-bagging-u8.png)

---

## 📚 Documentation Pages
![Documentation 1](./screenshots/documentation-u1.png)
![Documentation 2](./screenshots/documentation-u2.png)


## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd frontend
```

### 2. Install Frontend Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

### 3. Install Backend Dependencies

```bash
cd backend
pip install flask flask-cors scikit-learn pandas
# or
pip install -r requirements.txt  # if requirements.txt exists
```

### 4. Start the Backend Server

```bash
cd backend
python app.py
```

The Flask server will run on `http://localhost:5000`

### 5. Start the Frontend Development Server

In a new terminal:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

The Next.js app will run on `http://localhost:3000`

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## 📖 Usage

### Try It For Yourself

1. Navigate to the **"Try It For Yourself"** tab
2. Select a dataset (Diabetes, Heart Disease, or Breast Cancer)
3. Choose your target variable and input features
4. Adjust model parameters:
   - **Number of Estimators**: Number of trees in the ensemble (1-100)
   - **Sample Size Ratio**: Percentage of data used for each tree (10%-100%)
   - **Random State**: Seed for reproducibility
5. Click **"Run Analysis"** to see results
6. Compare single tree vs bagging classifier performance

### Upload Your Own Data

1. Navigate to the **"Data Upload"** tab
2. Upload a CSV file with your dataset
3. Configure features and parameters
4. Run the analysis

### Learn About Bagging

1. Navigate to the **"Documentation"** tab
2. Read about how bagging works
3. Explore the interactive deep dive animations

## 📁 Project Structure

```
frontend/
├── backend/
│   ├── app.py                 # Flask backend server
│   └── datasets/              # Sample datasets
│       ├── diabetes_sample_dataset.csv
│       ├── heart_disease_sample_dataset.csv
│       └── breast_cancer_sample_dataset.csv
├── src/
│   ├── app/
│   │   ├── page.tsx          # Main application page
│   │   ├── layout.tsx        # Root layout
│   │   └── globals.css       # Global styles
│   ├── components/
│   │   ├── BaggingFlowchart.tsx
│   │   ├── BaggingVisualFlow.tsx
│   │   ├── DeepDiveBagging.tsx
│   │   ├── EnhancedScatterPlot.tsx
│   │   ├── ScatterPlot.tsx
│   │   └── UploadPanel.tsx
│   └── lib/
│       └── runBagging.ts
├── public/                    # Static assets
├── package.json
└── README.md
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🎓 Understanding Bagging

Bagging (Bootstrap Aggregating) is an ensemble learning technique that:

1. **Bootstrap Sampling**: Creates multiple random subsets of the training data (with replacement)
2. **Train Multiple Models**: Trains a decision tree on each bootstrap sample
3. **Aggregate Predictions**: Combines predictions from all trees (majority voting for classification)
4. **Improve Performance**: Reduces variance and often improves accuracy compared to a single tree

This application visualizes this process and allows you to experiment with different parameters to see how they affect model performance.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Machine learning powered by [scikit-learn](https://scikit-learn.org/)
- Visualizations using [Plotly.js](https://plotly.com/javascript/)
