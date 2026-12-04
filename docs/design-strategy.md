## Screenshot-guided optical volume — November 13, 2026

The four supplied video stills show broad luminous spindle-like bodies, fine sharp filaments, very long tapered ends and graduated halos. This revision translates that cross-section and silhouette to the existing warm curved route; it does not copy the reference's vertical layout or blue palette.

- Bright sections now have variable-width ribbon geometry along the real spectrum curve, rather than constant-width strokes. Each body's middle is fuller and both ends taper naturally.
- Six nested, low-opacity cross-section layers form the halo, luminous body and fine inner core, without canvas downsampling or full-field blur. Broad bodies coexist with fine strands according to the existing thickness distribution.
- Counts (120 right, 60 left), baseline speeds (1.2 / 0.6 with ±5% strand variation), per-strand sleep dimming, geographic framing and time interactions are unchanged.
- Reference stills were visually inspected. The resulting website remains pending browser visual verification; static code checks are not a visual comparison.

## Strand-level sleep shading and alignment — November 13, 2026

Latest settings supersede previous global sleep-mask and fixed per-strand speed notes.

- Removed the shared destination-in darkness mask entirely. Each fiber now generates its own opacity pockets and softly staggered sleep transitions, including its carrier and glow. Dimming occurs in the emitted strand colors before compositing, with phase/lane variation, not a vertical shadow over the canvas.
- The thicker fibers have larger luminous cores (up to 8.5px) and slightly wider halos; fine strands remain distinct.
- Keep 120 right / 60 left fibers. Right 1.2× and left 0.6× are now baselines with a stable ±5% per-fiber multiplier, as requested for varied motion. Counts, route geometry and flight time calculations remain unchanged.
- Both city timezone blocks are right-aligned; Flight Duration stays left. Duration units are lowercase: `52 m`, `1 h`, `1 h 53 m`.
- 24 automated tests pass. The actual browser rendering remains unverified in this environment.

## Current light, reading and flight overlay — November 13, 2026

This section supersedes earlier speed and ticket-layout instructions.

- Keep the approved map composition and boundary brightness. Keep 180 fibers: 120 screen-right / 60 screen-left for this route.
- New fixed speed multipliers: **right 1.2× / left 0.6×**, using base 0.165 route spans/second (0.198 right / 0.099 left). No changes to flight duration or timezone calculations.
- Broader strand cores and layered halos retain long tails and varied lengths. A fixed journey-position opacity mask covers carriers, glow and bright cores together: Deep Sleep is 0.07 versus awake/eating 1.0. Long bright sections must dim when crossing sleeping regions; the brightness regions do not travel with individual heads.
- The vertical inspection guide is 170–260px tall. Flight Duration, Los Angeles Time Zone and New York Time Zone share a three-column row, with larger readings; narrative sits below. Elapsed time displays `52 M`, `1 H`, `1 H 53 M`.
- Plane hover now uses an open scene layout inspired by the supplied sketch: visible cities/airport codes, header name and seat, central time difference, right-side flight facts and Spirit at bottom left. No boarding-pass card, perforations or stub.
- Reference video found at `/Users/evali/Documents/Codex/2026-11-11/new-chat/reference.mp4`. Native playback is unavailable and offline AVFoundation extraction returned Cannot Decode; no claim of matching unseen video frames.
- 24 automated checks pass, including exact new translation speeds, elapsed formatting/UTC preservation, and sleep-to-awake brightness contrast. Browser visual verification remains unavailable.

## Optical density revision — November 13, 2026

Latest visual settings supersede older short-streak notes. The approved globe size, camera fit and airport coordinates are unchanged.

- Preserve the current allocation: 180 fibers, 120 screen-right and 60 screen-left for EWR–LAX. Translation remains right 1.0× / left 0.8× with base rate 0.165; no random translation-speed multipliers.
- Extend independent exposures from roughly 4–15% to 21–72% of the route span. Each existing fiber has a faint carrier plus travelling, uneven bright sections and a long fade. These are rendering layers of the same 180 fibers, not added quantity categories.
- Broaden lane separation and raise strand brightness/width, retaining fine cores, varied lengths, native pixel resolution and zero shadow blur. Distribute highlights along the strand instead of concentrating them in one projectile-like head.
- Boundary colors: country #686868, coast #494949, admin #454545. Land/ocean colors remain unchanged.
- Existing quantity, direction, speed and geometry tests pass. Browser visual verification is still unavailable; this is a visual iteration for user review.

## Current continuation — November 13, 2026

The latest “Projection and optical fidelity” section supersedes older layout notes below. The current working copy is `/Users/evali/Documents/ChatGPT/prototype2`.

- Airport overlay dots are mounted after Globe.GL initialization, which clears its host; this prevents their accidental removal. Geographic coordinates remain unchanged.
- Both canvases use native device pixel ratio. Globe framing has a single full-viewport CSS definition; screen-space label offsets remain independent.
- Coastline geometry is prepared once. Country-selected admin chunks are parsed once and cached.
- `scripts/build-preview.py` now synchronizes CSS as well as JavaScript into the standalone HTML.
- Validation: 22 automated tests pass. Three new mathematical projection/lifecycle checks cover 1440 × 900, 1024 × 768 and 600 × 768, including offscreen sphere center, limb clearance, horizontal margins, endpoint span and marker survival. These use a perspective-camera model and a mocked Globe lifecycle, not a real WebGL browser.
- Actual browser appearance and motion remain unverified: the environment denied local server binding and browser file-URL navigation. Do not interpret automated tests as visual approval. The previous localhost URL is not confirmed running in this session.

## Active system rules

- Geographic reference span: EWR–LAX great-circle distance. Equal or shorter routes are static everywhere; only longer routes may follow inspection progress.
- Current geography must show North America with EWR and LAX at their actual coordinates. Synchronize viewport projection before fitting; no delayed/stale screen-coordinate search.
- Departure side sits 20vh above arrival side; direction reverses for eastbound travel. Do not confuse timeline slope with fiber-category movement.
- Preserve light material while using symmetric endpoint fades and varied bright exposures.
- Flight details use a restrained boarding-pass outline and tear-off stub. Keep metadata factual and hover-away dismissal immediate.
- README contains exact offsets and current implementation values; these rules supersede historical notes below.

## Phase 1 correction
Use a genuine Globe.GL sphere, neutral near-black surface and actual airport coordinates. Automatic midpoint/frustum framing must support future routes. Keep the globe static between route/resize changes. Draw light as continuous curves and attach the hover guide to the same curve. Plane details close as soon as the pointer leaves the icon. The former warped world map and image-strip light renderer are retired. Day/night lighting is deferred until the user approves phase 1.

## Current layout
Use the curved world silhouette and arcing optical field for the upper two thirds. Keep the lower third for the spatial memory and synchronized city-clock readouts. The flight-detail overlay dims the scene without stopping the animation or moving city names. Name and airplane control remain at upper left. See README for current data and asset sources.

> Current quantity and fixed speed specification: see README.md, “Current algorithm”. Earlier 60/40 counts and speed modulation below are historical. No layout redesign is included in this algorithm update.

# Prototype 2 — Design strategy

## 当前决定

这是后续所有航程共用的设计原则。当前阶段是第一部分 EVA 的纽约—洛杉矶飞行记录。本次只整理文档，不修改页面的光效或交互。

## 1. 保留光的形态与运动质感

已确定的视觉语言：横向聚拢的光束；亮部饱满、两端渐尖；细光丝、宽光斑与柔和外晕叠加；不同长度、宽度与亮度；近黑背景和留白；平滑连续的双向运动，不能像实体电缆，不能出现突然抽动或机械跳帧。

目前的基准：220 束，60% 向右、40% 向左；向右速度 0.165、向左 0.060 画布宽度/秒；每束固定 ±5% 随机速度差。叙事状态可平滑调制这些参数，未来航程沿用这一光的材质。

## 2. 颜色由窗外的光照决定

**光束形态保持一致，配色随航程中所见的天空、日光和夜色改变。金黄色不是所有航程的固定主题色。**

| 窗外环境 | 配色方向 | 视觉过渡 |
| --- | --- | --- |
| 明亮日间 | 暖白、亮金黄、浅琥珀 | 保持通透与明亮的日照感 |
| 接近日落 | 浅金、橙、桃粉、少量紫 | 从日光逐渐进入晚霞，不突变切色 |
| 完整日落过程 | 保留天空蓝，与金橙、粉紫逐渐交叠，再进入深蓝 | 依实际观察顺序推进，不把色相顺序当成所有日落的固定规律 |
| 蓝调时刻 | 灰蓝、靛蓝、柔和紫 | 暖色淡出，保留少量余光 |
| 夜间 | 深蓝、低亮度紫、少量冷白 | 大面积暗部与局部光点并存 |
| 再次日出 | 深蓝向淡紫、桃色、金白变化 | 缓慢恢复亮度与暖色 |

当前 EVA 记录采用用户对日间飞行的记忆：窗外持续明亮、有阳光，因此保持明亮金黄和暖白。这是用户叙事／艺术设定，并非已验证的沿途太阳高度计算。06:00 的光照实际还会取决于日期、位置、天气和高度。

## 3. 三个时间层不要混淆

- **飞行时长 / elapsed duration**：横轴的固定时间跨度，例如六小时。决定一个场景占据多长的轴。
- **Civil time / 地方钟表时间**：标注出发、到达，以及纽约参考时间和目的地时间。跨时区改变钟表读数，但不直接触发天空颜色变化。
- **沿途太阳与可见天空 / solar-light experience**：决定光线的颜色和基础明暗。需要依据当时的位置与时间或用户记录；不是只看出发地和目的地的钟表。

主观记忆是叠加在以上时间结构上的第四层表达：睡眠、吃东西、清醒程度调节光束的清晰度、厚度、亮度和流动速度，不替代实际持续时间。

## 4. 环境颜色与主观感知分别编码

- 环境层控制主色：日光、晚霞、夜色。
- 感知层控制清晰度与节奏：睡觉时更淡、更细、相对更快；清醒或吃东西时更饱满、更亮；断续睡眠是连续变化的片段。
- 因此，白天睡着可以仍然是金色但变淡；夜间吃饭可以更清晰、更亮，但不需要突然变成白天的金色。
- 悬停揭示两层解释：当时窗外是什么光照，以及 EVA 当时在做什么。

## 5. 长途航程场景（用户举例，非核实事实）

用户提出的未来想象案例：上海飞纽约，晚上约 22:00 出发，途中可能遇到持续约 1 小时 30 分钟的晚霞，再进入夜间。这用来说明颜色可以沿整段旅程改变，并不证明某条航线、某次航班会经过哈萨克斯坦或在那个位置看见日落。

是否遇到日落、发生在哪、持续多久，须由真实日期、航迹、时间与观察资料决定。不要根据地名或时区猜测。确定的 90 分钟日落应在六小时轴中占四分之一，而不是只用一个一闪而过的渐变。

长途飞行可以包含夜间 → 晚霞 → 夜间或其他经验证的日照序列；沿用同一光束材质，用局部配色与过渡表达。

## 6. 后续每个飞行记录应收集的资料

- 乘客名字、日期、航空公司、机场、能核实的航班号。
- 实际或明确标注为近似的出发／到达时间，以及总时长。
- 观察到的日光、晚霞、夜间片段及其起止时间。
- 用户活动：睡眠、醒来、吃饭、看窗外，以及主观时间感。
- 资料来源和确定程度：真实记录、个人回忆、艺术重建、示意，分别说明。

## 7. 文档与文件维护

入口始终为同一个 index.html；README 记录全项目风格与运行方式，本文件记录设计原则，docs/brief.md 留存历史决定。历史 brief 中与当前策略冲突的旧配色决定，以本文件为准。

用户希望最终项目位于：
/Users/evali/Desktop/PARSONS/school/四/studio/prototype2/web/prototype2

复制或移动完成与否，必须以文件验证结果为准，不因文件夹已存在就假定最新代码已经在那里。

## 8. 背景航线地图

背景为当前航程对应的低对比地图，不抢光效主体。悬停光带按旅程进度高亮当前时区区域，已经过区域以更淡颜色保留；航线标记随进度移动。当前 EWR → LAX 使用美国本土简化轮廓、示意弧线及四个时区带。六小时记忆段与四个时区独立划分，不将每小时当作一个时区。地图进度不是已验证的实际飞机位置；准确航迹／边界接入后再替换示意。其他航程需同步更换地图范围、端点及区域。

## 9. 航向与镜像

纽约到洛杉矶为西行：时间轴右起左终，右侧 New York / 00:00，左侧 Los Angeles / 06:00。整体镜像光场，内容顺序不改；60% 主流向左、40% 反向向右，速度量级及随机差不变。背景地图保留正常东西方向，以暗色、弧面投影降低存在感。取消全大写、页脚说明和暂停按钮、悬停提示、顶部横线。顶部展示航程详情；准确日期未确认前不编造具体日。
