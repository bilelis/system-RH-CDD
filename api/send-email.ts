import { Resend } from 'resend';

export const config = {
    runtime: 'edge',
};

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req: Request) {
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const body = await req.json();
        const { to, subject, pdfUrl, employeeName } = body;

        // Note: On Resend Free Tier, you can only send to the email address you signed up with,
        // unless you verify a domain.
        const data = await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: to, // Ensure this request comes with a valid email for testing
            subject: subject,
            html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563EB;">Nouveau Contrat de Travail</h1>
          <p>Bonjour ${employeeName},</p>
          <p>Votre contrat CDD a été généré et est désormais disponible.</p>
          <div style="margin: 20px 0;">
            <a href="${pdfUrl}" style="background-color: #2563EB; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Télécharger le contrat
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            Si le lien ne fonctionne pas, copiez et collez l'adresse suivante dans votre navigateur :<br/>
            ${pdfUrl}
          </p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="color: #888; font-size: 12px;">Cordialement,<br/>L'équipe RH</p>
        </div>
      `,
        });

        return new Response(JSON.stringify(data), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error: any) {
        console.error('Email error:', error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
