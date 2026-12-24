# Lydia Chen — Portfolio

A responsive, static portfolio built with HTML, CSS, and vanilla JavaScript. No frameworks, packages, subscriptions, external fonts, APIs, or build command. All files can be hosted on GitHub Pages using a public repository and GitHub Free.

## 1. Preview on your computer

1. Extract the ZIP (on Windows: right-click > Extract All).
2. Open the extracted folder. Double-click **index.html** to preview the website.
3. For editing, install the free Visual Studio Code editor if you don't already use it. Open the extracted folder with File > Open Folder.
4. Save changes, then refresh the browser. You can also use VS Code's Live Server extension or run `python -m http.server 8000` in a terminal and open http://localhost:8000, but neither is required.

## 2. Customize your information

- **index.html**: change the main text, headings, project cards, education, experience, skills, and contact introduction. Review the supplied descriptions for accuracy and permission before publishing.
- **script.js**: the PROFILE block at the top is the easiest place to configure your public email, GitHub, LinkedIn, résumé PDF, and artwork. In the PROJECTS block you can change the project detail modal, highlights, project images, and source/demo URLs. To change project card titles or summaries, edit them in index.html too.
- **style.css**: edit the colors in the :root block at the beginning. Change responsive layouts and typography here.
- **assets/**: store your own images and your public résumé PDF. Use simple lowercase filenames and exact case-sensitive paths. Sample art areas are placeholders, not your artwork. Project illustrations and charts are illustrative rather than screenshots or experimental results.

### Add a résumé PDF

1. Save your current, public-facing résumé as `resume.pdf` in the assets folder. Remove private address, phone, or other information you don't want public.
2. In script.js, change `resume: ''` to `resume: 'assets/resume.pdf'`.
3. The Download PDF button will appear automatically. A printable summary of experience is already part of the website.

### Add your artwork and project media

1. Copy your own JPG, PNG, or WebP images into assets. Only upload artwork and screenshots you are allowed to share, especially employer-related material.
2. In PROFILE.artwork, set each value to a relative path, e.g. `illustration: 'assets/illustration.jpg'`.
3. In PROJECTS, set the corresponding `image` value to your screenshot, e.g. `image: 'assets/godot-game.jpg'`. This replaces the illustrative project cover. The filename must match exactly.
4. Set the project's `code` and `demo` values to the real, public URL if available. The links appear in the detail popup.

### Add contact links

In script.js, complete the PROFILE fields with your own public email and URLs. Blank values stay hidden. The website has no backend or form collection; the email link opens the visitor's email application.

## 3. Publish on GitHub Pages for free (no terminal needed)

1. Go to https://github.com/ and sign in.
2. Click the plus icon followed by **New repository**, unless your portfolio repository already exists.
3. Name the repository **YOUR-USERNAME.github.io**, replacing YOUR-USERNAME with your exact GitHub username. Select **Public** and create it. (You may initialize it with a README.)
4. In the repository's **Code** tab, select **Add file > Upload files**. If it is empty, use the upload link shown on the page.
5. Unzip the downloaded portfolio first, then upload the files INSIDE the extracted folder: index.html, style.css, script.js, README.md, and the assets folder (with your images and résumé). Do not upload the ZIP or an extra enclosing portfolio folder. If the README already exists, you can overwrite it with this guide.
6. Click **Commit changes**. You should see index.html directly in the repository root.
7. Go to the repository's **Settings > Pages**.
8. Under Build and deployment, set Source to **Deploy from a branch**.
9. Choose **main** and **/ (root)** (or the actual default branch name) and click **Save**.
10. Wait for the deployment to complete. The Pages settings will display the website URL; visit https://YOUR-USERNAME.github.io/. If needed, look at the **Actions** tab for deployment status.

Official GitHub documentation:
- https://docs.github.com/en/pages/quickstart
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 4. Update your live site

Edit the files locally, preview them, and then upload the changed files to the same paths in your GitHub repository and commit. GitHub Pages republishes from the selected branch. You can also edit individual text files directly in GitHub using the pencil icon.

## Checklist before publishing

- [ ] Verify your name, program, internship dates, and work descriptions.
- [ ] Add your correct public contact information and resume PDF.
- [ ] Replace placeholder artwork and concept covers with real images.
- [ ] Add real project links and update project descriptions as needed.
- [ ] Check the website on a phone and desktop.
- [ ] Check permissions for any employer work or artwork you upload.
- [ ] Do not publish private personal information, secret/API keys, or confidential project content.

The portfolio files and content are ready for deployment, but they are not published on a GitHub account yet.
