# alimostafa-editor.github.io

Plain HTML, CSS and JavaScript. There is no build step.

- `index.html`: all the text, videos, clients and reviews.
- `assets/style.css`: colours and layout. The blue is `--blue` at the top.
- `assets/app.js`: the 3D hero, video player, filters and calendar.
- `assets/thumbs/`: 960x540 WebP thumbnails.
- `assets/video/`: short silent clips.

To add a video, copy one `<button class="film">` block in `index.html`. Change the YouTube id in `data-play`, the title, the channel and the image. Add `data-ring` to the button if it should also appear in the 3D ring, and keep the ring at about 15 clips.

After changing `style.css` or `app.js`, raise the `?v=` number in `index.html` so visitors get the new version at once.
