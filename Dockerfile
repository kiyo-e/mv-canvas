FROM docker.io/cloudflare/sandbox:0.7.0

# Install ffmpeg for audio processing (use /tmp for package cache to avoid space issues)
RUN apt-get update \
  && mkdir -p /tmp/apt/partial \
  && apt-get -o Dir::Cache::archives=/tmp/apt -o Dir::Cache::archives::partial=/tmp/apt/partial install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/* /tmp/apt

# Required during local development to access exposed ports
EXPOSE 8080
