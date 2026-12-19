// 아크 온라인 TURN 열쇠 발급기 (Cloudflare Worker)
// 이 코드에는 비밀값이 없어요. 키는 Worker 설정의 비밀값(Secrets)에 넣어요:
//   TURN_KEY_ID         = TURN 키 ID
//   TURN_KEY_API_TOKEN  = TURN 키 비밀값 (만들 때 한 번만 보여 줘요)
// 게임 사이트에서 온 요청에만 6시간짜리 임시 TURN 열쇠를 나눠 줘요.

const ALLOW = ['https://hyu8843.github.io'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const ok = ALLOW.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : ALLOW[0],
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!ok) return new Response('forbidden', { status: 403, headers: cors });

    const r = await fetch(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttl: 21600 }),
      }
    );
    if (!r.ok) return new Response('turn error ' + r.status, { status: 502, headers: cors });
    const j = await r.json();
    return new Response(JSON.stringify({ iceServers: j.iceServers }), {
      headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  },
};
