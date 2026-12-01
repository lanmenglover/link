function generateShortCode(length = 6) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        const body = await request.json();
        const { url, ttl, mask } = body; // 新增接收 mask 参数

        // 1. 验证 URL 是否合法
        try {
            new URL(url);
        } catch (_) {
            return new Response(JSON.stringify({ error: '无效的 URL 格式，请包含 http:// 或 https://' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // 2. 生成短码
        const code = generateShortCode();

        // 3. 将长链接和是否隐藏的配置打包成 JSON 字符串
        const dataToStore = JSON.stringify({
            url: url,
            mask: Boolean(mask)
        });

        // 4. 存入 Cloudflare KV
        if (ttl && ttl > 0) {
            const validTtl = Math.max(ttl, 60);
            await env.LINKS.put(code, dataToStore, { expirationTtl: validTtl });
        } else {
            await env.LINKS.put(code, dataToStore);
        }

        // 5. 返回结果
        return new Response(JSON.stringify({ code }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (err) {
        return new Response(JSON.stringify({ error: '服务器内部错误: ' + err.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
