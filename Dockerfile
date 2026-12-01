FROM denoland/deno:2.9.8
WORKDIR /app
COPY src_*.mjs main.mjs ./
EXPOSE 10000
ENV PORT=10000
CMD ["run", "--allow-all", "main.mjs"]
