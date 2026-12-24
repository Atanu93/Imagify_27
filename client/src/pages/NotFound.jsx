import { Link } from "react-router-dom";

const NotFound = () => (
    <div className="nf">
        <style>{`
      .nf { min-height: 70vh; display: flex; flex-direction: column;
            align-items: center; justify-content: center; text-align: center; }
      .nf h1 { font-size: clamp(6rem, 22vw, 12rem); font-weight: 800; line-height: 1;
               background: linear-gradient(90deg, #2563eb, #9333ea);
               -webkit-background-clip: text; background-clip: text; color: transparent;
               animation: nf-float 3s ease-in-out infinite; }
      .nf h2 { font-size: 1.75rem; font-weight: 600; margin-top: 1rem; }
      .nf p { color: #6b7280; margin: 0.75rem 0 2rem; }
      .nf a { padding: 0.8rem 2rem; border-radius: 999px; color: white;
              background: linear-gradient(90deg, #2563eb, #9333ea);
              transition: transform 0.2s; }
      .nf a:hover { transform: scale(1.07); }
      @keyframes nf-float { 50% { transform: translateY(-16px); } }
    `}</style>

        <h1>404</h1>
        <h2>This image was never generated 🎨</h2>
        <p>We imagined really hard, but this page doesn't exist.</p>
        <Link to="/">Back to Home</Link>
    </div>
);

export default NotFound;