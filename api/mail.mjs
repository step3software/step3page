// Server only. No visitor-supplied subject, HTML, links, or arbitrary message body.
export async function sendReport(email, text, config = process.env, request = fetch) {
  const { STEP3_TENANT, STEP3_APP_ID, STEP3_APP_SECRET, STEP3_MAILBOX } = config;
  if (![STEP3_TENANT, STEP3_APP_ID, STEP3_APP_SECRET, STEP3_MAILBOX].every(Boolean)) {
    throw Error('Mail is not configured');
  }
  const signal = AbortSignal.timeout(12000);
  const token = await request('https://login.microsoftonline.com/' + encodeURIComponent(STEP3_TENANT) + '/oauth2/v2.0/token', {
    method: 'POST', signal,
    body: new URLSearchParams({ client_id: STEP3_APP_ID, client_secret: STEP3_APP_SECRET,
      grant_type: 'client_credentials', scope: 'https://graph.microsoft.com/.default' })
  });
  if (!token.ok) throw Error('Mail authentication failed');
  const { access_token } = await token.json();
  if (!access_token) throw Error('Mail authentication failed');
  const result = await request('https://graph.microsoft.com/v1.0/users/' + encodeURIComponent(STEP3_MAILBOX) + '/sendMail', {
    method: 'POST', signal, headers: { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: {
      subject: 'Your Step3Software business automation assessment',
      body: { contentType: 'Text', content: text },
      toRecipients: [{ emailAddress: { address: email } }]
    }, saveToSentItems: true })
  });
  if (result.status !== 202) throw Error('Mail request failed');
}
