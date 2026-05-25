/**
 * 塔罗牌图片 URL — 直接使用服务器本地文件
 * 图片存放在 public/cards/{name_short}.jpg
 */

export function getCardImageUrl(nameShort: string): string {
  return `/cards/${nameShort}.jpg`
}
