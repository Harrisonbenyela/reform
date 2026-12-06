import './globals.css';
import Navbar from '@/components/Navbar';
import { SITE_NAME, TAGLINE } from '@/lib/constants';

export const metadata = {
  title: { default: `${SITE_NAME} – Reform Opportunities`, template: `%s | ${SITE_NAME}` },
  description: TAGLINE,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Navbar />
        <main>{children}</main>
        <footer className="footer">
          <div className="container">
            <strong>REFOPPS</strong> – Reform Opportunities · {TAGLINE}
            <div className="small">A Reform IT initiative · Bamenda, Cameroon</div>
          </div>
        </footer>
      </body>
    </html>
  );
}
