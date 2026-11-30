// 生成随机短码 (6位字母数字组合)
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
        const { url, ttl } = body;

        // 1. 验证 URL 是否合法
        try {
            new URL(url);
        } catch (_) {
            return new Response(JSON.stringify({ error: '无效的 URL 格式，请包含 http:// 或 https://' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // 2. 生成短码（简单起见，这里不做冲突检测，6位62进制有560亿种组合，极难冲突）
        const code = generateShortCode();

        // 3. 存入 Cloudflare KV
        // 注意：env.LINKS 是我们在 Cloudflare 后台绑定的 KV 命名空间变量名
        if (ttl && ttl > 0) {
            // Cloudflare KV 要求 expirationTtl 最小为 60 秒
            const validTtl = Math.max(ttl, 60);
            await env.LINKS.put(code, url, { expirationTtl: validTtl });
        } else {
            // 永久有效
            await env.LINKS.put(code, url);
        }

        // 4. 返回结果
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