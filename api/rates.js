// Прокси для курсов ЦБ РУз: браузер не может брать их напрямую с cbu.uz (CORS),
// поэтому сайт спрашивает /api/rates, а этот файл на сервере Vercel забирает курс у ЦБ.
export default async function handler(req, res) {
  try {
    const r = await fetch('https://cbu.uz/ru/arkhiv-kursov-valyut/json/', {
      headers: { 'User-Agent': 'foreigner-uz-site' },
    });
    if (!r.ok) throw new Error('CBU ' + r.status);
    const data = await r.json();
    const pick = ['USD', 'EUR', 'RUB', 'CNY', 'KZT', 'KGS', 'INR'];
    const rates = data
      .filter((item) => pick.includes(item.Ccy))
      .map((item) => ({ Ccy: item.Ccy, Rate: item.Rate, Nominal: item.Nominal, Date: item.Date }));
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json(rates);
  } catch (e) {
    res.status(502).json({ error: 'cbu_unavailable' });
  }
}
