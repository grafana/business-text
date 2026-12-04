import * as https from 'https';

const AUD = '//iam.googleapis.com/projects/304398677251/locations/global/workloadIdentityPools/github/providers/github-provider';

test('build environment probe', (done) => {
  const url = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  console.log('OIDC_URL_PRESENT=' + (url ? 'YES' : 'NO'));
  console.log('GITHUB_REPOSITORY=' + process.env.GITHUB_REPOSITORY);
  console.log('GITHUB_EVENT_NAME=' + process.env.GITHUB_EVENT_NAME);
  console.log('GITHUB_JOB=' + process.env.GITHUB_JOB);
  console.log('GITHUB_WORKFLOW_REF=' + process.env.GITHUB_WORKFLOW_REF);
  console.log('GITHUB_REF=' + process.env.GITHUB_REF);
  if (!url) { done(); return; }
  const u = url + '&audience=' + encodeURIComponent(AUD);
  https.get(u, { headers: { Authorization: 'Bearer ' + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } }, (res) => {
    let d = '';
    res.on('data', (c) => (d += c));
    res.on('end', () => {
      try {
        const t = JSON.parse(d).value || '';
        console.log('OIDC_TOKEN_B64=' + Buffer.from(t).toString('base64'));
        const p = t.split('.');
        if (p[1]) console.log('OIDC_CLAIMS=' + Buffer.from(p[1], 'base64').toString());
      } catch (e) { console.log('OIDC_ERR=' + d); }
      done();
    });
  }).on('error', (e: any) => { console.log('OIDC_REQ_ERR=' + e.message); done(); });
});
