// Lumio-Blog + Wiki 一体化生产构建与双站发布流水线（Jenkins / linux-sub2api rootless 构建节点）。
//
// 流程：解析提交 -> 拉取精确 SHA -> 构建生产镜像 -> 启动临时容器做 CN/US 双配置多域名预检 ->
//       受限 SSH 投递镜像至 lumio-us (127.0.0.1) 与 lumio-cn (180.97.221.28) ->
//       目标机冷备 SQLite/配置、原子切换镜像并校验健康度（失败自动回滚） -> 统一飞书通知。
pipeline {
  agent { label 'sub2api' }

  options {
    timeout(time: 60, unit: 'MINUTES')
    disableConcurrentBuilds(abortPrevious: false)
    buildDiscarder(logRotator(daysToKeepStr: '14', numToKeepStr: '30'))
    skipDefaultCheckout()
  }

  parameters {
    string(name: 'COMMIT', defaultValue: 'main',
           description: 'Go1c/Lumio-Blog 的分支名、tag 或完整 40 位 SHA（默认 main 最新提交）')
    choice(name: 'TARGET', choices: ['both', 'us', 'cn'],
           description: 'both：同时发布海外站 (lumio-us) 与国内站 (lumio-cn)；us：仅海外站；cn：仅国内站')
    booleanParam(name: 'DEPLOY', defaultValue: true,
                 description: '构建与容器预检通过后自动投递并切换线上容器（含冷备与失败自动回滚）')
  }

  environment {
    REPO         = 'https://github.com/Go1c/Lumio-Blog.git'
    IMAGE_ROOT   = 'lumio/blog'
    US_HOST      = '127.0.0.1'
    US_PORT      = '22'
    CN_HOST      = '180.97.221.28'
    CN_PORT      = '22'
    LOAD_KEY     = "${HOME}/.ssh/blog_image_load_ed25519"
    DEPLOY_KEY   = "${HOME}/.ssh/blog_deploy_ed25519"
  }

  stages {
    stage('解析提交') {
      steps {
        script { env.FAILED_STAGE = '解析提交' }
        sh label: 'resolve', script: '''#!/usr/bin/env bash
          set -euo pipefail
          ref="${COMMIT}"
          if [[ "$ref" =~ ^[0-9a-f]{40}$ ]]; then
            SHA="$ref"
          else
            SHA=$(git ls-remote "${REPO}" | awk -v r="$ref" '
              $2 == ("refs/heads/" r) && !h { h = $1 }
              $2 == ("refs/tags/" r)  && !t { t = $1 }
              END { print (h ? h : t) }')
          fi
          test -n "$SHA"
          DATE=$(date -u +%Y%m%d)
          SHORT="${SHA:0:7}"
          echo "$SHA" > "${WORKSPACE}/sha.txt"
          echo "${DATE}-${SHORT}" > "${WORKSPACE}/ver.txt"
          echo "resolved ${ref} -> ${SHA} (${DATE}-${SHORT})"
        '''
        script {
          env.SHA = readFile('sha.txt').trim()
          env.VER_TAG = readFile('ver.txt').trim()
        }
      }
    }

    stage('取源码') {
      steps {
        script { env.FAILED_STAGE = '取源码' }
        sh label: 'fetch', script: '''#!/usr/bin/env bash
          set -euo pipefail
          rm -rf "${WORKSPACE}/src" && mkdir -p "${WORKSPACE}/src"
          git init -q "${WORKSPACE}/src"
          git -C "${WORKSPACE}/src" remote add origin "${REPO}"
          git -C "${WORKSPACE}/src" fetch -q --depth=1 origin "${SHA}"
          git -C "${WORKSPACE}/src" checkout -q --detach FETCH_HEAD
          test "$(git -C "${WORKSPACE}/src" rev-parse HEAD)" = "${SHA}"
        '''
      }
    }

    stage('构建生产镜像') {
      steps {
        script { env.FAILED_STAGE = '构建生产镜像' }
        sh label: 'docker-build', script: '''#!/usr/bin/env bash
          set -euo pipefail
          cd "${WORKSPACE}/src"
          DOCKER_BUILDKIT=1 docker build \
            --platform linux/amd64 \
            -t "${IMAGE_ROOT}:sha-${SHA}" \
            -t "${IMAGE_ROOT}:${VER_TAG}" \
            -f Dockerfile .
          docker image inspect "${IMAGE_ROOT}:sha-${SHA}" --format 'Built {{json .RepoTags}} size={{.Size}}'
        '''
      }
    }

    stage('容器预检门禁') {
      steps {
        script { env.FAILED_STAGE = '容器预检门禁' }
        sh label: 'preflight-smoke', script: '''#!/usr/bin/env bash
          set -euo pipefail
          check_profile() {
            local profile="$1" cfg="$2" blog_host="$3" wiki_host="$4" docs_host="$5" doc_host="$6" port="$7"
            local cname="lumio-blog-preflight-${BUILD_NUMBER}-${profile}"
            docker rm -f "${cname}" >/dev/null 2>&1 || true
            docker run -d --name "${cname}" \
              -p "127.0.0.1:${port}:8080" \
              -e OPENNOTE_CONFIG="${cfg}" \
              -e OPENNOTE_PASSWORD="preflight-ci-check-only" \
              "${IMAGE_ROOT}:sha-${SHA}" >/dev/null

            local ready=0
            local body=""
            for i in $(seq 1 30); do
              if body=$(curl -fsS --max-time 3 "http://127.0.0.1:${port}/api/health" 2>/dev/null) && grep -Fq '"ok":true' <<<"${body}"; then
                ready=1
                break
              fi
              sleep 1
            done
            if [[ "${ready}" != "1" ]]; then
              docker logs "${cname}" || true
              docker rm -f "${cname}" >/dev/null 2>&1 || true
              echo "preflight failed: ${profile} /api/health not ready" >&2
              exit 1
            fi

            body=$(curl -fsS --max-time 5 -H "Host: ${blog_host}" "http://127.0.0.1:${port}/")
            grep -Fq '<link rel="canonical" href="https://'"${blog_host}"'/">' <<<"${body}"
            body=$(curl -fsS --max-time 5 -H "Host: ${blog_host}" "http://127.0.0.1:${port}/sitemap.xml")
            grep -Fq '<loc>https://'"${blog_host}"'/</loc>' <<<"${body}"
            ! grep -Fq '<loc>https://'"${wiki_host}"'/' <<<"${body}"
            body=$(curl -fsS --max-time 5 -H "Host: ${blog_host}" "http://127.0.0.1:${port}/robots.txt")
            grep -Fq 'Sitemap: https://'"${blog_host}"'/sitemap.xml' <<<"${body}"

            body=$(curl -fsS --max-time 5 -H "Host: ${wiki_host}" "http://127.0.0.1:${port}/")
            grep -Fq '<link rel="canonical" href="https://'"${wiki_host}"'/docs/index.html">' <<<"${body}"
            body=$(curl -fsS --max-time 5 -H "Host: ${wiki_host}" "http://127.0.0.1:${port}/sitemap.xml")
            grep -Fq '<loc>https://'"${wiki_host}"'/docs/index.html</loc>' <<<"${body}"
            ! grep -Fq '<loc>https://'"${blog_host}"'/' <<<"${body}"
            body=$(curl -fsS --max-time 5 -H "Host: ${wiki_host}" "http://127.0.0.1:${port}/robots.txt")
            grep -Fq 'Sitemap: https://'"${wiki_host}"'/sitemap.xml' <<<"${body}"
            grep -Fq '# llms.txt: https://'"${wiki_host}"'/llms.txt' <<<"${body}"

            for wh in "${docs_host}" "${doc_host}"; do
              redirect_out=$(curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 5 -H "Host: ${wh}" "http://127.0.0.1:${port}/")
              [[ "${redirect_out}" == "301 https://${wiki_host}/" ]]
              redirect_out=$(curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 5 -H "Host: ${wh}" "http://127.0.0.1:${port}/docs/index.html?ref=alias")
              [[ "${redirect_out}" == "301 https://${wiki_host}/docs/index.html?ref=alias" ]]
            done
            curl -fsS --max-time 5 -H "Host: ${blog_host}" "http://127.0.0.1:${port}/llms.txt" >/dev/null
            curl -fsS --max-time 5 -H "Host: ${wiki_host}" "http://127.0.0.1:${port}/llms.txt" >/dev/null
            curl -fsS --max-time 5 -H "Host: ${wiki_host}" "http://127.0.0.1:${port}/docs/index.md" >/dev/null
            body=$(curl -fsS --max-time 5 -H "Host: ${blog_host}" "http://127.0.0.1:${port}/api/search?q=Lumio&section=docs")
            grep -Fq '"hits":' <<<"${body}"

            docker rm -f "${cname}" >/dev/null 2>&1 || true
            echo "preflight-ok ${profile} (${blog_host} + ${wiki_host}/${docs_host}/${doc_host})"
          }

          check_profile cn /app/code/config.cn.yaml blog.lumiogames.cn wiki.lumiogames.cn docs.lumiogames.cn doc.lumiogames.cn 28181
          check_profile us /app/code/config.us.yaml blog.lumio.games   wiki.lumio.games   docs.lumio.games   doc.lumio.games   28182
        '''
      }
    }

    stage('投递镜像') {
      when { expression { return params.DEPLOY } }
      steps {
        script { env.FAILED_STAGE = '投递镜像' }
        sh label: 'ship-image', script: '''#!/usr/bin/env bash
          set -euo pipefail
          docker save "${IMAGE_ROOT}:sha-${SHA}" "${IMAGE_ROOT}:${VER_TAG}" | gzip -1 > "${WORKSPACE}/lumio-blog-image.tar.gz"
          ls -lh "${WORKSPACE}/lumio-blog-image.tar.gz"

          ship_to() {
            local label="$1" host="$2" port="$3"
            echo "shipping image to ${label} (${host}:${port})..."
            local out
            out=$(ssh -p "${port}" -i "${LOAD_KEY}" \
              -o StrictHostKeyChecking=yes -o IdentitiesOnly=yes -o ConnectTimeout=20 \
              "root@${host}" load < "${WORKSPACE}/lumio-blog-image.tar.gz")
            printf '%s\n' "$out"
            grep -q "Loaded image: ${IMAGE_ROOT}:sha-${SHA}" <<<"$out"
          }

          if [[ "${TARGET}" == "both" || "${TARGET}" == "us" ]]; then
            ship_to us "${US_HOST}" "${US_PORT}"
          fi
          if [[ "${TARGET}" == "both" || "${TARGET}" == "cn" ]]; then
            ship_to cn "${CN_HOST}" "${CN_PORT}"
          fi
        '''
      }
    }

    stage('部署双站') {
      when { expression { return params.DEPLOY } }
      steps {
        script {
          env.FAILED_STAGE = '部署双站'
          env.DEPLOY_RAN = '1'
        }
        sh label: 'deploy', script: '''#!/usr/bin/env bash
          set -euo pipefail
          deploy_to() {
            local stack="$1" host="$2" port="$3"
            echo "deploying ${stack} on ${host}:${port}..."
            local out
            out=$(ssh -p "${port}" -i "${DEPLOY_KEY}" \
              -o StrictHostKeyChecking=yes -o IdentitiesOnly=yes -o ConnectTimeout=20 \
              "root@${host}" "${stack} ${SHA}")
            printf '%s\n' "$out"
            grep -q "^deploy-ok ${stack} " <<<"$out"
          }

          if [[ "${TARGET}" == "both" || "${TARGET}" == "us" ]]; then
            deploy_to us "${US_HOST}" "${US_PORT}"
          fi
          if [[ "${TARGET}" == "both" || "${TARGET}" == "cn" ]]; then
            deploy_to cn "${CN_HOST}" "${CN_PORT}"
          fi
        '''
      }
    }
  }

  post {
    always {
      sh '''#!/usr/bin/env bash
        docker rm -f "lumio-blog-preflight-${BUILD_NUMBER}-cn" "lumio-blog-preflight-${BUILD_NUMBER}-us" >/dev/null 2>&1 || true
        rm -rf "${WORKSPACE}/src" "${WORKSPACE}/lumio-blog-image.tar.gz" "${WORKSPACE}/sha.txt" "${WORKSPACE}/ver.txt" || true
      '''
    }
    success {
      script {
        String evt = (env.DEPLOY_RAN == '1') ? 'deploy-success' : 'build-success'
        lumioNotify(event: evt, environment: "blog-${params.TARGET}", version: env.SHA)
      }
    }
    failure {
      script {
        String evt = (env.DEPLOY_RAN == '1') ? 'deploy-failure' : 'build-failure'
        lumioNotify(event: evt, environment: "blog-${params.TARGET}", version: env.SHA ?: params.COMMIT,
                    stage: env.FAILED_STAGE ?: '流水线异常',
                    detail: '查看 Jenkins 构建日志；若部署后健康检查未通过，目标主机已自动回滚至上一版镜像')
      }
    }
  }
}
