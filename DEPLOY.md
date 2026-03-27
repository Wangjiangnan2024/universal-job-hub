# GitHub Pages 部署说明

## 1. 上传仓库

把 `universal-job-hub` 目录作为一个独立仓库上传到 GitHub。

推荐仓库名：

- `universal-job-hub`
- `job-knowledge-hub`
- `ai-resume-tailor`

## 2. 开启 GitHub Pages

在仓库设置中：

1. 打开 `Settings`
2. 打开 `Pages`
3. 在 `Build and deployment` 中选择：
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/ (root)`
4. 保存

几分钟后即可得到公开访问链接。

## 3. 使用建议

- 首页入口文件为 `index.html`
- 示例导入文件为 `sample-knowledge-base.json`
- API Key 只会保存在用户浏览器本地，不会写进仓库

## 4. 发布前建议

1. 补充仓库封面图或演示截图
2. 在 README 中写清楚功能和限制
3. 如果后续要支持服务端能力，再拆出后端仓库
