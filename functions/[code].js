export async function onRequestGet(context) {
    const { params, env } = context;
    const code = params.code;

    // 从 KV 中获取长链接
    const longUrl = await env.LINKS.get(code);

    if (longUrl) {
        // 如果找到，执行 302 临时重定向
        // 注意：这里一定要用 302 而不是 301。因为 301 会被浏览器永久缓存，导致"过期失效"功能在同一个浏览器上不起作用。
        return Response.redirect(longUrl, 302);
    } else {
        // 如果没找到（或者已过期被自动销毁）
        const html = `
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>链接已失效</title>
            <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-gray-100 h-screen flex items-center justify-center">
            <div class="bg-white p-8 rounded-lg shadow-md text-center">
                <h1 class="text-4xl mb-4">🗑️</h1>
                <h2 class="text-xl font-bold text-gray-800 mb-2">链接不存在或已过期</h2>
                <p class="text-gray-600 mb-6">您访问的短链接可能已经超过了设定的有效期。</p>
                <a href="/" class="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">返回首页生成新链接</a>
            </div>
        </body>
        </html>`;
        
        return new Response(html, {
            status: 404,
            headers: { 'Content-Type': 'text/html;charset=UTF-8' }
        });
    }
}