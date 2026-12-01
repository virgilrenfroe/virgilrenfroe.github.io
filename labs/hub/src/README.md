# Labs hub source

`hub.js` one level up is built from these files with esbuild and three.js r170 (MIT):

    npm i three@0.170.0 esbuild@0.24
    npx esbuild main.js --bundle --format=esm --minify --target=es2020 --outfile=../hub.js --legal-comments=eof
