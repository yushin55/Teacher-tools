// AI 교육 글의 종류와 링크 다루기

export const KINDS = { video: '강의 영상', doc: '교육 자료' };

const parse = (url) => {
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) ? u : null;
  } catch {
    return null;
  }
};

// 사이트 안에서 바로 재생할 방법. 모르는 주소면 null 이고, 그때는 새 창으로 엽니다.
export function playerOf(url = '') {
  if (/^\/(?!\/).+\.(mp4|webm)$/i.test(url)) return { type: 'video', src: url }; // 사이트에 있는 예시 영상
  const u = parse(url);
  if (!u) return null;
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  const parts = u.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = host === 'youtu.be' ? parts[0]
      : u.searchParams.get('v') || (['shorts', 'embed', 'live'].includes(parts[0]) ? parts[1] : '');
    if (!/^[\w-]{11}$/.test(id || '')) return null;
    const start = seconds(u.searchParams.get('t') || u.searchParams.get('start'));
    return {
      type: 'iframe',
      src: `https://www.youtube-nocookie.com/embed/${id}?rel=0${start ? `&start=${start}` : ''}`,
      thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }
  if (host === 'vimeo.com' && /^\d+$/.test(parts[0] || '')) {
    const hash = /^[\da-f]+$/i.test(parts[1] || '') ? `?h=${parts[1]}` : ''; // 일부 공개 영상
    return { type: 'iframe', src: `https://player.vimeo.com/video/${parts[0]}${hash}` };
  }
  if (host === 'drive.google.com' && parts[0] === 'file' && /^[\w-]+$/.test(parts[2] || '')) {
    return { type: 'iframe', src: `https://drive.google.com/file/d/${parts[2]}/preview` };
  }
  if (/\.(mp4|webm)$/i.test(u.pathname)) return { type: 'video', src: u.href };
  return null;
}

// 유튜브 시작 시각: 90, 90s, 1m30s, 1h2m3s
function seconds(t) {
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t || '');
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
}

// 강의가 여럿인 글(lessons)에서 지금 볼 강의. 주소에 번호가 없거나 없는 번호면 1강입니다. 강의가 하나뿐인 글이면 null
export function lessonAt(post, no) {
  const { id, lessons = [] } = post;
  if (!lessons.length) return null;
  const list = lessons.map((lesson, i) => ({ ...lesson, no: i + 1, name: `${i + 1}강 ${lesson.title}`, to: `/ai/${id}${i ? `/${i + 1}` : ''}` }));
  const i = Math.max(0, list.findIndex((lesson) => String(lesson.no) === no));
  return { list, now: list[i], prev: list[i - 1], next: list[i + 1] };
}

// 자료 링크 버튼에 쓰는 이름
export function linkLabel(url) {
  if (/\.pdf($|[?#])/i.test(url)) return 'PDF 열기';
  const host = parse(url)?.hostname.replace(/^www\./, '');
  return host ? `자료 열기 (${host})` : '자료 열기';
}

// 본문의 주소를 링크로 바꾸기 위해 글을 [글, 주소, 글, 주소, …] 로 나눕니다. 문장 끝의 마침표와 괄호는 주소에서 뺍니다.
export const splitLinks = (text) => text.split(/(https?:\/\/[^\s<>"']*[^\s<>"'.,!?)\]])/);

export function filterPosts(posts, { kind, query }) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return posts.filter((p) => {
    const text = [p, ...(p.lessons ?? [])].flatMap((x) => [x.title, x.desc, x.body]).concat(p.tool, p.author, KINDS[p.kind]).join(' ').toLowerCase();
    return (!kind || p.kind === kind) && words.every((w) => text.includes(w));
  });
}
