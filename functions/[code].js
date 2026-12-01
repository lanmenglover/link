export async function onRequestGet(context) {
    const { params, env } = context;
    const code = params.code;

    // 从 KV 中获取数据
    const rawData = await env.LINKS.get(code);

    if (rawData) {
        let longUrl = rawData;
        let isMasked = false;

        // 尝试解析 JSON 数据（兼容以前直接存字符串的老数据）
        try {
            const parsedData = JSON.parse(rawData);
            longUrl = parsedData.url;
            isMasked = parsedData.mask;
        } catch (e) {
            // 如果解析失败，说明是以前生成的老链接，默认不隐藏直接跳转
            isMasked = false;
        }

        // 分支 1：如果用户勾选了“隐藏真实链接”
        if (isMasked) {
            const maskHtml = `
            <!DOCTYPE html>
            <html lang="zh-CN">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
                <title>正在加载...</title>
                <style>
                    body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background-color: #f3f4f6; }
                    iframe { width: 100%; height: 100%; border: none; display: block; }
                </style>
            </head>
            <body>
                <iframe src="${longUrl}" allowfullscreen sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
            </body>
            </html>`;

            return new Response(maskHtml, {
                status: 200,
                headers: { 'Content-Type': 'text/html;charset=UTF-8' }
            });
        } 
        // 分支 2：如果未勾选，执行常规的 302 跳转
        else {
            return Response.redirect(longUrl, 302);
        }

    } else {
        // 如果没找到（或者已过期），显示 404 页面
        const errorHtml = `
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
         <!--       <a href="/" class="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">返回首页生成新链接</a>  -->
            </div>
        </body>
        </html>`;
        
        return new Response(errorHtml, {
            status: 404,
            headers: { 'Content-Type': 'text/html;charset=UTF-8' }
        });
    }
}
