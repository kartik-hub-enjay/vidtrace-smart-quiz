/**
 * Test: Try direct timedtext with SOCS consent cookie and proper session.
 */

async function test() {
  const videoId = 'PHe0bXAIuk0'; // CS50

  // Step 1: Visit youtube.com first to get a proper session
  console.log('Getting session cookies...');
  const homeResp = await fetch('https://www.youtube.com', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    redirect: 'follow'
  });
  const homeCookies = homeResp.headers.getSetCookie?.() || [];
  const sessionCookies = homeCookies.map(c => c.split(';')[0]).join('; ');
  console.log('Session cookies:', sessionCookies.substring(0, 100));

  // Add SOCS consent cookie
  const allCookies = sessionCookies + '; SOCS=CAESEwgDEgk2OTA3NjkyNjQaAmVuIAEaBgiA_t2yBg; CONSENT=PENDING+987';

  // Step 2: Get watch page with session
  console.log('Fetching watch page...');
  const watchResp = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cookie': allCookies,
      'Referer': 'https://www.youtube.com/'
    }
  });
  const html = await watchResp.text();
  const watchCookies = watchResp.headers.getSetCookie?.() || [];
  const finalCookies = allCookies + '; ' + watchCookies.map(c => c.split(';')[0]).join('; ');

  // Get player response
  const prMatch = html.match(/var ytInitialPlayerResponse\s*=\s*(\{.+?\});/);
  if (!prMatch) { console.log('No player response'); return; }
  const pr = JSON.parse(prMatch[1]);
  const caps = pr?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
  console.log('Caption tracks:', caps?.length);

  if (!caps || caps.length === 0) { console.log('No captions available'); return; }

  const enCap = caps.find(t => t.languageCode === 'en') || caps[0];

  // Step 3: Try fetching captions with full session
  const captionUrl = enCap.baseUrl;
  console.log('Fetching captions...');
  const capResp = await fetch(captionUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept': '*/*',
      'Cookie': finalCookies,
      'Referer': `https://www.youtube.com/watch?v=${videoId}`
    }
  });
  const capText = await capResp.text();
  console.log('Caption response - status:', capResp.status, 'length:', capText.length);
  if (capText.length > 0) {
    console.log('First 300 chars:', capText.substring(0, 300));
  }

  // Also try json3
  const json3Url = captionUrl + '&fmt=json3';
  const j3Resp = await fetch(json3Url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Cookie': finalCookies,
      'Referer': `https://www.youtube.com/watch?v=${videoId}`
    }
  });
  const j3Text = await j3Resp.text();
  console.log('json3 - status:', j3Resp.status, 'length:', j3Text.length);
  if (j3Text.length > 0) console.log('json3 first 200:', j3Text.substring(0, 200));
}

test().catch(e => console.error(e));

test();
