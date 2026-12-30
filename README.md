# zuzannaprzekop.pl

Statyczna strona (HTML) + jedna funkcja Vercel `api/contact.js` (formularze kontaktu i newslettera, wysyłka przez Resend).

Zmienne środowiskowe w Vercel: `RESEND_API_KEY`, `MAIL_TO`, `MAIL_FROM` (np. `Strona <strona@audyt.zuzannaprzekop.pl>`).
Newsletter: `api/contact.js` wysyła mail z podpisanym linkiem, a `api/potwierdz.js` po kliknięciu dodaje adres do MailerLite (`MAILERLITE_API_KEY`). Limit: 5 wysyłek na 10 minut z jednego IP w kodzie i osobna reguła w Vercel Firewall.
Bez zmiennych formularz kontaktowy otwiera pocztę odwiedzającego (mailto).

Źródło projektu: artefakt Design „Strona zuzannaprzekop.pl – kierunki wizualne”.
start
