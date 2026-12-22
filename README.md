# Portfolio

Trang portfolio một trang, viết bằng Nuxt 4, Vue 3, TypeScript và Tailwind CSS 4. Nền rừng núi vẽ bằng canvas 2D, tiểu đồng là SVG có khớp. Không có file ảnh và không dùng thư viện animation.

## Chạy

Cần Node 22 trở lên.

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run generate   # xuất trang tĩnh ra .output/public
```

Thư mục `.output/public` đưa lên host tĩnh nào cũng được (Vercel, Cloudflare, Netlify).

## Sửa nội dung

Tất cả nằm trong `app/content/`:

| File | Nội dung |
|---|---|
| `profile.ts` | Tên, câu giới thiệu, email, link |
| `projects.ts` | Các project. Có thể thêm `href` và `image` |
| `skills.ts` | Kỹ năng. `usedIn` là `id` của project |
| `experience.ts` | Kinh nghiệm làm việc |
| `disciple.ts` | Lời thoại của tiểu đồng |

Tìm `TODO` để thấy những chỗ còn là dữ liệu mẫu.

## Cấu trúc

```
app/
  content/                 nội dung trang
  components/              chỉ render, nhận props
  composables/
    useStage.ts            vòng lặp khung hình duy nhất: đọc scroll, di chuyển tiểu đồng, vẽ nền
    useSkillDrag.ts        kéo hoặc chạm kỹ năng vào lò
    useReached.ts          tiểu đồng đã đi qua phần tử chưa (đèn lồng)
  disciple/
    motion.ts              trạng thái và tốc độ, không đụng DOM
    rig.ts                 biến trạng thái thành tư thế
  scenery/
    palette.ts             màu theo thời gian trong ngày
    layout.ts              đo vị trí chữ để cây cối tránh ra
    trail.ts               con đường đá
    world.ts               đặt đồi, cây, đá, thác, làng
    painter.ts             vẽ từng khung hình
    plants.ts landmarks.ts shapes.ts particles.ts
```

## Chỉnh nhanh

| Muốn đổi | Sửa ở |
|---|---|
| Tốc độ chạy, lúc nào bay kiếm, lúc nào ngồi thiền | Các hằng số đầu `disciple/motion.ts` |
| Kích thước tiểu đồng | `scaleOf` trong `composables/useStage.ts` |
| Màu bình minh, ban ngày, hoàng hôn, tối | `TONES` trong `scenery/palette.ts` |
| Loại cây theo từng đoạn | `pickPlant` trong `scenery/world.ts` |
| Hình tiểu đồng | SVG trong `components/disciple/DiscipleActor.vue` |

Mỗi section có `data-scene`, `data-side` và một khối `data-scene-content`. Con đường tự chạy sang phía không có chữ. Thêm section mới thì thêm tên của nó vào `SceneId` trong `scenery/layout.ts`.
