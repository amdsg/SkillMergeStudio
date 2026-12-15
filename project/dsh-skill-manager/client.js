window.__ModuleLoader__.load({
  id: 'dsh-skill-manager',
  factory: require => {
    const module = { exports: {} }
    const exports = module.exports
    const React = require('react')
    const { createElement: h, Fragment, useEffect, useMemo, useRef, useState } = React

    const NS = 'settings.dshSkillManager'
    const inject = ['slots', 'locale']
    const DICT = {
      zh: {
        nav: '技能与插件',
        studio: 'SkillMerge 工作台',
        scanRoots: '扫描目录（每行一个）',
        scan: '扫描技能',
        refreshSkills: '刷新技能',
        noEngineSkills: '暂无已扫描技能',
        select: '选择',
        mergeName: '合并产物名称',
        platform: '导出目标',
        previewMerge: '预览合并',
        createMerge: '合并所选技能',
        exportDeepSeek: '导出 DeepSeek 包',
        engineStarting: '正在启动 SkillMergeStudio 引擎…',
        engineReady: '本地引擎已连接',
        scanQueued: '扫描任务已提交',
        mergeQueued: '合并任务已提交',
        exportQueued: '正在生成 DeepSeek 技能包',
        jobRunning: '处理中',
        previewReady: '预览就绪',
        scanRequired: '先选择至少一个扫描目录。',
        mergeRequired: '至少选择一个技能。',
        selected: '已选择',
        sourceCount: '个来源',
        sections: '章节数',
        warnings: '提示',
        openDownload: '下载包',
        engineUnavailable: '引擎不可用',
        title: '技能工作台',
        subtitle: '把常用 Skill 收纳成库，整理插件来源与状态。',
        local: '本地管理',
        skills: 'Skills',
        plugins: '插件目录',
        skillCount: '技能总数',
        activeCount: '已启用',
        pluginCount: '插件收藏',
        search: '搜索名称、描述或标签',
        addSkill: '新建 Skill',
        addPlugin: '添加插件',
        export: '导出备份',
        import: '导入文件',
        all: '全部',
        enabled: '启用',
        disabled: '停用',
        edit: '编辑',
        delete: '删除',
        copy: '复制内容',
        noSkills: '还没有 Skill',
        noPlugins: '还没有插件记录',
        emptyHint: '从右上角添加一条记录，建立自己的技能库。',
        name: '名称',
        summary: '简介',
        content: 'Skill 内容（Markdown）',
        tags: '标签（逗号分隔）',
        source: '来源链接',
        status: '整理状态',
        saved: '已收藏',
        review: '待评估',
        save: '保存',
        cancel: '取消',
        close: '关闭',
        required: '请填写名称和 Skill 内容。',
        deleteConfirm: '确定删除这条记录吗？',
        loading: '正在读取本地资料…',
        error: '读取失败',
        pluginNote: '插件目录仅记录信息；不会安装、启用或修改 DSH 中的其他插件。',
        skillNote: '技能库保存在本机；此插件不会自动注入或运行技能。',
        importError: '文件格式不支持。请选择本插件导出的 JSON 备份或 SKILL.md。',
        importDone: '导入完成',
        exportDone: '备份已下载',
        copied: 'Skill 内容已复制',
        sourceLabel: '查看来源',
      },
      en: {
        nav: 'Skills & plugins',
        studio: 'SkillMerge workspace',
        scanRoots: 'Scan directories (one per line)',
        scan: 'Scan skills',
        refreshSkills: 'Refresh skills',
        noEngineSkills: 'No scanned skills yet',
        select: 'Select',
        mergeName: 'Merged skill name',
        platform: 'Export target',
        previewMerge: 'Preview merge',
        createMerge: 'Merge selected skills',
        exportDeepSeek: 'Export DeepSeek package',
        engineStarting: 'Starting SkillMergeStudio engine…',
        engineReady: 'Local engine connected',
        scanQueued: 'Scan job submitted',
        mergeQueued: 'Merge job submitted',
        exportQueued: 'Building DeepSeek skill package',
        jobRunning: 'Working',
        previewReady: 'Preview ready',
        scanRequired: 'Choose at least one scan directory first.',
        mergeRequired: 'Select at least one skill.',
        selected: 'Selected',
        sourceCount: 'sources',
        sections: 'Sections',
        warnings: 'Warnings',
        openDownload: 'Download package',
        engineUnavailable: 'Engine unavailable',
        title: 'Skill workspace',
        subtitle: 'Keep useful skills organized and track plugin references.',
        local: 'Local library',
        skills: 'Skills',
        plugins: 'Plugin catalog',
        skillCount: 'Total skills',
        activeCount: 'Enabled',
        pluginCount: 'Saved plugins',
        search: 'Search name, summary, or tags',
        addSkill: 'New skill',
        addPlugin: 'Add plugin',
        export: 'Export backup',
        import: 'Import file',
        all: 'All',
        enabled: 'Enabled',
        disabled: 'Disabled',
        edit: 'Edit',
        delete: 'Delete',
        copy: 'Copy content',
        noSkills: 'No skills yet',
        noPlugins: 'No plugin records yet',
        emptyHint: 'Add a record to start building your library.',
        name: 'Name',
        summary: 'Summary',
        content: 'Skill content (Markdown)',
        tags: 'Tags (comma separated)',
        source: 'Source URL',
        status: 'Review status',
        saved: 'Saved',
        review: 'To review',
        save: 'Save',
        cancel: 'Cancel',
        close: 'Close',
        required: 'Enter a name and skill content.',
        deleteConfirm: 'Delete this record?',
        loading: 'Loading local library…',
        error: 'Could not load',
        pluginNote: 'This is a reference catalog only; it does not install, enable, or modify other DSH plugins.',
        skillNote: 'Skills are stored locally; this plugin does not inject or run them.',
        importError: 'Unsupported file. Choose an exported JSON backup or a SKILL.md file.',
        importDone: 'Import complete',
        exportDone: 'Backup downloaded',
        copied: 'Skill content copied',
        sourceLabel: 'View source',
      },
    }

    const CSS = `
      .dsm-root{--dsm-accent:var(--dsw-alias-state-business-primary,#2866e8);--dsm-text:var(--dsw-alias-label-primary,#182230);--dsm-muted:var(--dsw-alias-label-tertiary,#697586);--dsm-border:var(--dsw-alias-border-l1,#e5e9f0);--dsm-panel:var(--dsw-alias-background-l1,#fff);--dsm-soft:color-mix(in srgb,var(--dsm-accent) 9%,transparent);color:var(--dsm-text);font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
      .dsm-root *{box-sizing:border-box}.dsm-shell{max-width:1180px;margin:0 auto;padding:24px 24px 44px}
      .dsm-hero{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding:24px;border:1px solid var(--dsm-border);border-radius:18px;background:linear-gradient(120deg,var(--dsm-panel),var(--dsm-soft));box-shadow:0 12px 30px #1822300b}
      .dsm-eyebrow{display:flex;align-items:center;gap:8px;color:var(--dsm-accent);font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
      .dsm-mark{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--dsm-accent);color:#fff;font-size:12px}
      .dsm-hero h2{margin:10px 0 4px;font-size:24px;line-height:1.2}.dsm-hero p{margin:0;color:var(--dsm-muted);max-width:60ch}
      .dsm-hero-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
      .dsm-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:38px;padding:8px 13px;border:1px solid var(--dsm-border);border-radius:10px;background:var(--dsm-panel);color:var(--dsm-text);font:inherit;font-weight:650;cursor:pointer;transition:transform .15s,box-shadow .15s,border-color .15s}
      .dsm-btn:hover{border-color:var(--dsm-accent);box-shadow:0 5px 16px #18223012;transform:translateY(-1px)}.dsm-btn:disabled{opacity:.55;cursor:not-allowed;transform:none}
      .dsm-btn.primary{background:var(--dsm-accent);border-color:var(--dsm-accent);color:#fff}.dsm-btn.danger{color:#b42318}
      .dsm-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}
      .dsm-stat{padding:16px 18px;border:1px solid var(--dsm-border);border-radius:14px;background:var(--dsm-panel)}
      .dsm-stat strong{display:block;font-size:24px;line-height:1.25}.dsm-stat span{display:block;margin-top:3px;color:var(--dsm-muted);font-size:12px}
      .dsm-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:22px 0 14px}
      .dsm-tabs{display:flex;gap:4px;padding:4px;border:1px solid var(--dsm-border);border-radius:12px;background:var(--dsm-panel)}
      .dsm-tab{border:0;border-radius:8px;background:transparent;padding:8px 12px;color:var(--dsm-muted);font:inherit;font-weight:650;cursor:pointer}
      .dsm-tab.active{background:var(--dsm-soft);color:var(--dsm-accent)}
      .dsm-search{width:min(360px,100%);height:40px;padding:0 12px;border:1px solid var(--dsm-border);border-radius:10px;background:var(--dsm-panel);color:var(--dsm-text);font:inherit}
      .dsm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:12px}
      .dsm-card{display:flex;flex-direction:column;min-height:210px;padding:16px;border:1px solid var(--dsm-border);border-radius:14px;background:var(--dsm-panel);transition:border-color .15s,transform .15s,box-shadow .15s}
      .dsm-card:hover{border-color:color-mix(in srgb,var(--dsm-accent) 50%,var(--dsm-border));transform:translateY(-2px);box-shadow:0 12px 26px #1822300b}
      .dsm-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.dsm-card h3{margin:0;font-size:16px;line-height:1.35;overflow-wrap:anywhere}
      .dsm-card p{margin:8px 0 14px;color:var(--dsm-muted);font-size:13px;overflow-wrap:anywhere}
      .dsm-tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto}.dsm-tag,.dsm-status{display:inline-flex;align-items:center;padding:3px 8px;border-radius:999px;background:var(--dsm-soft);color:var(--dsm-accent);font-size:11px;font-weight:650}
      .dsm-status{background:#f1f5f9;color:#526174}.dsm-status.enabled{background:#e8f7ef;color:#18794e}.dsm-status.review{background:#fff5e5;color:#a15c00}
      .dsm-card-actions{display:flex;gap:6px;margin-top:14px;padding-top:12px;border-top:1px solid var(--dsm-border)}
      .dsm-card-actions .dsm-btn{min-height:32px;padding:5px 9px;font-size:12px}
      .dsm-link{color:var(--dsm-accent);font-size:12px;font-weight:650;text-decoration:none}.dsm-link:hover{text-decoration:underline}
      .dsm-note{display:flex;align-items:flex-start;gap:8px;margin:14px 0 0;padding:11px 13px;border-radius:10px;background:var(--dsm-soft);color:var(--dsm-muted);font-size:12px}
      .dsm-empty,.dsm-loading{grid-column:1/-1;padding:52px 20px;text-align:center;border:1px dashed var(--dsm-border);border-radius:14px;color:var(--dsm-muted)}
      .dsm-empty strong{display:block;margin-bottom:5px;color:var(--dsm-text);font-size:15px}
      .dsm-toast{position:sticky;bottom:12px;width:fit-content;max-width:100%;margin:12px auto 0;padding:9px 14px;border:1px solid var(--dsm-border);border-radius:10px;background:var(--dsm-panel);box-shadow:0 8px 24px #18223018}
      .dsm-overlay{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:20px;background:#10182880}
      .dsm-dialog{width:min(620px,100%);max-height:min(90vh,850px);overflow:auto;border:1px solid var(--dsm-border);border-radius:16px;background:var(--dsm-panel);box-shadow:0 24px 80px #10182840}
      .dsm-dialog-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid var(--dsm-border)}
      .dsm-dialog-head h3{margin:0;font-size:18px}.dsm-form{display:grid;gap:12px;padding:20px}
      .dsm-field{display:grid;gap:5px;color:var(--dsm-text);font-size:12px;font-weight:650}
      .dsm-field input,.dsm-field textarea,.dsm-field select{width:100%;padding:10px 11px;border:1px solid var(--dsm-border);border-radius:9px;background:var(--dsm-panel);color:var(--dsm-text);font:inherit;font-size:13px}
      .dsm-field textarea{min-height:100px;resize:vertical}.dsm-field textarea.content{min-height:230px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px}
      .dsm-form-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:4px}
      .dsm-error{padding:11px 13px;border-radius:10px;background:#fff0ee;color:#a5281b}
      .dsm-studio{display:grid;gap:14px;padding:18px;border:1px solid var(--dsm-border);border-radius:14px;background:var(--dsm-panel)}
      .dsm-studio-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
      .dsm-studio-head h3{margin:0;font-size:17px}.dsm-studio-head p{margin:3px 0 0;color:var(--dsm-muted);font-size:12px}
      .dsm-studio-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      .dsm-studio-skills{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;max-height:340px;overflow:auto}
      .dsm-studio-skill{display:flex;align-items:flex-start;gap:9px;padding:11px;border:1px solid var(--dsm-border);border-radius:10px;cursor:pointer}
      .dsm-studio-skill input{margin-top:4px;accent-color:var(--dsm-accent)}
      .dsm-studio-skill span{min-width:0}.dsm-studio-skill strong,.dsm-studio-skill small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .dsm-studio-skill small{margin-top:3px;color:var(--dsm-muted);font-size:11px}
      .dsm-studio-merge{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding-top:14px;border-top:1px solid var(--dsm-border)}
      .dsm-studio-merge .dsm-studio-actions{grid-column:1/-1;justify-content:flex-end}
      .dsm-preview{display:flex;gap:16px;flex-wrap:wrap;padding:12px;border-radius:10px;background:var(--dsm-soft);font-size:12px}
      .dsm-muted{color:var(--dsm-muted);font-size:12px}
      .dsm-hidden{display:none!important}.dsm-root :focus-visible{outline:2px solid var(--dsm-accent);outline-offset:2px}
      @media(max-width:700px){.dsm-shell{padding:14px}.dsm-hero{display:block;padding:18px}.dsm-hero-actions{justify-content:flex-start;margin-top:16px}.dsm-toolbar{align-items:stretch;flex-direction:column}.dsm-search{width:100%}.dsm-stats{gap:7px}.dsm-stat{padding:12px}.dsm-stat strong{font-size:20px}.dsm-stat span{font-size:11px}.dsm-studio-head{align-items:flex-start;flex-direction:column}.dsm-studio-merge{grid-template-columns:1fr}}
      @media(prefers-color-scheme:dark){.dsm-status{background:#263244;color:#bdc9d8}.dsm-status.enabled{background:#123a2a;color:#8ee0b2}.dsm-status.review{background:#4a351b;color:#f7c66c}.dsm-error{background:#461f1d;color:#ffb4a9}}
    `

    function api(path, options = {}) {
      const base = new URL('api/dsh-skill-manager', document.baseURI).pathname
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 10000)
      return fetch(`${base}${path}`, {
        ...options,
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'error',
        signal: controller.signal,
      }).then(async response => {
        const text = await response.text()
        let payload = {}
        if (text !== '') {
          try { payload = JSON.parse(text) } catch { payload = { error: text.slice(0, 200) } }
        }
        if (!response.ok) throw new Error(payload.error ?? `HTTP ${response.status}`)
        return payload
      }).finally(() => clearTimeout(timer))
    }

    function send(path, method, value) {
      return api(path, {
        method,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(value),
      })
    }

    async function studioApi(path, method = 'GET', value = undefined) {
      const options = method === 'GET' ? {} : {
        method,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(value ?? {}),
      }
      const payload = await api(`/engine${path}`, options)
      if (payload?.ok !== true) throw new Error(payload?.error?.message ?? payload?.error ?? 'SkillMergeStudio request failed')
      return payload.data
    }

    async function studioDownload(path, filename) {
      const base = new URL('api/dsh-skill-manager', document.baseURI).pathname
      const response = await fetch(`${base}/engine${path}`, {
        credentials: 'same-origin',
        cache: 'no-store',
        redirect: 'error',
      })
      if (!response.ok) {
        let payload = {}
        try { payload = await response.json() } catch {}
        throw new Error(payload?.error?.message ?? payload?.error ?? `HTTP ${response.status}`)
      }
      const url = URL.createObjectURL(await response.blob())
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = filename
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    async function waitForJob(jobId) {
      const deadline = Date.now() + 10 * 60 * 1000
      while (Date.now() < deadline) {
        const job = await studioApi(`/api/jobs/${encodeURIComponent(jobId)}`)
        if (job.status === 'succeeded') return job.result
        if (job.status === 'failed' || job.status === 'cancelled') {
          throw new Error(job.error?.message ?? job.error?.fix ?? `Job ${job.status}`)
        }
        await new Promise(resolve => setTimeout(resolve, 900))
      }
      throw new Error('SkillMergeStudio task timed out')
    }

    function download(name, contents, type) {
      const url = URL.createObjectURL(new Blob([contents], { type }))
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = name
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    function ManagerPage({ t }) {
      const [catalog, setCatalog] = useState(null)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const [tab, setTab] = useState('skills')
      const [query, setQuery] = useState('')
      const [editor, setEditor] = useState(null)
      const [notice, setNotice] = useState('')
      const fileInput = useRef(null)

      const reload = async () => {
        setBusy(true)
        setError('')
        try { setCatalog(await api('/catalog')) } catch (reason) { setError(String(reason?.message ?? reason)) }
        finally { setBusy(false) }
      }

      useEffect(() => { void reload() }, [])

      const skills = catalog?.skills ?? []
      const plugins = catalog?.plugins ?? []
      const visible = useMemo(() => {
        const entries = tab === 'skills' ? skills : plugins
        const needle = query.trim().toLowerCase()
        if (needle === '') return entries
        return entries.filter(item => [item.name, item.summary, item.source, ...(item.tags ?? [])]
          .join(' ').toLowerCase().includes(needle))
      }, [tab, skills, plugins, query])

      const toast = message => {
        setNotice(message)
        setTimeout(() => setNotice(''), 2600)
      }

      const save = async value => {
        const isSkill = editor.kind === 'skill'
        if (value.name.trim() === '' || (isSkill && value.content.trim() === '')) {
          setError(t('required'))
          return
        }
        setBusy(true)
        setError('')
        try {
          const endpoint = isSkill ? 'skills' : 'plugins'
          const path = editor.id ? `/${endpoint}/${encodeURIComponent(editor.id)}` : `/${endpoint}`
          const result = await send(path, editor.id ? 'PUT' : 'POST', {
            ...value,
            tags: value.tagsText.split(',').map(tag => tag.trim()).filter(Boolean),
          })
          setCatalog(current => {
            if (!current) return current
            const key = isSkill ? 'skills' : 'plugins'
            const record = isSkill ? result.skill : result.plugin
            const items = current[key].filter(item => item.id !== record.id)
            return { ...current, [key]: [record, ...items] }
          })
          setEditor(null)
          toast(t('saved'))
        } catch (reason) {
          setError(String(reason?.message ?? reason))
        } finally {
          setBusy(false)
        }
      }

      const remove = async (kind, id) => {
        if (!window.confirm(t('deleteConfirm'))) return
        const endpoint = kind === 'skill' ? 'skills' : 'plugins'
        setBusy(true)
        try {
          await api(`/${endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' })
          setCatalog(current => ({
            ...current,
            [kind === 'skill' ? 'skills' : 'plugins']: current[kind === 'skill' ? 'skills' : 'plugins'].filter(item => item.id !== id),
          }))
          setError('')
        } catch (reason) { setError(String(reason?.message ?? reason)) }
        finally { setBusy(false) }
      }

      const toggleSkill = async skill => {
        setBusy(true)
        try {
          const result = await send(`/skills/${encodeURIComponent(skill.id)}`, 'PUT', {
            ...skill,
            enabled: !skill.enabled,
          })
          setCatalog(current => ({
            ...current,
            skills: current.skills.map(item => item.id === skill.id ? result.skill : item),
          }))
        } catch (reason) { setError(String(reason?.message ?? reason)) }
        finally { setBusy(false) }
      }

      const exportBackup = () => {
        download('dsh-skill-manager-backup.json', JSON.stringify({
          formatVersion: 1,
          skills,
          plugins,
        }, null, 2), 'application/json')
        toast(t('exportDone'))
      }

      const importFile = async event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return
        setBusy(true)
        setError('')
        try {
          const text = await file.text()
          if (file.name.toLowerCase().endsWith('.md')) {
            const result = await send('/skills', 'POST', {
              name: file.name.replace(/\.md$/i, ''),
              summary: '',
              content: text,
              tags: [],
              enabled: true,
            })
            setCatalog(current => ({ ...current, skills: [result.skill, ...(current?.skills ?? [])] }))
          } else {
            const backup = JSON.parse(text)
            if (backup?.formatVersion !== 1 || !Array.isArray(backup.skills) || !Array.isArray(backup.plugins)) {
              throw new Error(t('importError'))
            }
            const imported = await send('/import', 'POST', backup)
            setCatalog(current => ({
              ...current,
              skills: [...imported.skills, ...(current?.skills ?? [])],
              plugins: [...imported.plugins, ...(current?.plugins ?? [])],
            }))
          }
          toast(t('importDone'))
        } catch (reason) { setError(String(reason?.message ?? reason)) }
        finally { setBusy(false) }
      }

      const copySkill = async skill => {
        try {
          await navigator.clipboard.writeText(skill.content)
          toast(t('copied'))
        } catch (reason) { setError(String(reason?.message ?? reason)) }
      }

      const openEditor = (kind, item = undefined) => setEditor({
        kind,
        id: item?.id,
        name: item?.name ?? '',
        summary: item?.summary ?? '',
        content: item?.content ?? '',
        tagsText: item?.tags?.join(', ') ?? '',
        source: item?.source ?? '',
        status: item?.status ?? 'saved',
        enabled: item?.enabled ?? true,
      })

      const stats = [
        [skills.length, t('skillCount')],
        [skills.filter(item => item.enabled).length, t('activeCount')],
        [plugins.length, t('pluginCount')],
      ]

      return h('div', { className: 'dsm-root' },
        h('div', { className: 'dsm-shell' },
          h('header', { className: 'dsm-hero' },
            h('div', null,
              h('div', { className: 'dsm-eyebrow' },
                h('span', { className: 'dsm-mark', 'aria-hidden': 'true' }, 'SM'),
                h('span', null, t('local'))),
              h('h2', null, t('title')),
              h('p', null, t('subtitle'))),
            h('div', { className: 'dsm-hero-actions' },
              h('button', { type: 'button', className: 'dsm-btn', onClick: exportBackup, disabled: busy }, t('export')),
              h('button', { type: 'button', className: 'dsm-btn', onClick: () => fileInput.current?.click(), disabled: busy }, t('import')),
              h('input', {
                ref: fileInput,
                className: 'dsm-hidden',
                type: 'file',
                accept: '.json,.md,text/markdown,application/json',
                onChange: importFile,
                'aria-label': t('import'),
              }))),
          h('section', { className: 'dsm-stats', 'aria-label': t('title') },
            stats.map(([value, label]) => h('div', { className: 'dsm-stat', key: label },
              h('strong', null, value),
              h('span', null, label)))),
          h('div', { className: 'dsm-toolbar' },
            h('div', { className: 'dsm-tabs', role: 'tablist' },
                h('button', {
                  className: `dsm-tab${tab === 'studio' ? ' active' : ''}`,
                  type: 'button',
                  role: 'tab',
                  'aria-selected': tab === 'studio',
                  onClick: () => setTab('studio'),
                }, t('studio')),
              h('button', {
                className: `dsm-tab${tab === 'skills' ? ' active' : ''}`,
                type: 'button',
                role: 'tab',
                'aria-selected': tab === 'skills',
                onClick: () => setTab('skills'),
              }, t('skills')),
              h('button', {
                className: `dsm-tab${tab === 'plugins' ? ' active' : ''}`,
                type: 'button',
                role: 'tab',
                'aria-selected': tab === 'plugins',
                onClick: () => setTab('plugins'),
              }, t('plugins'))),
            h('input', {
              className: 'dsm-search',
              type: 'search',
              value: query,
              placeholder: t('search'),
              onChange: event => setQuery(event.target.value),
              'aria-label': t('search'),
            }),
            tab !== 'studio' ? h('button', {
              type: 'button',
              className: 'dsm-btn primary',
              disabled: busy,
              onClick: () => openEditor(tab === 'skills' ? 'skill' : 'plugin'),
            }, tab === 'skills' ? `＋ ${t('addSkill')}` : `＋ ${t('addPlugin')}`) : null),
          error ? h('div', { className: 'dsm-error', role: 'alert' }, error) : null,
          tab === 'studio' ? h(EngineStudio, { t }) : h('section', { className: 'dsm-grid', 'aria-live': 'polite' },
            catalog === null && !error
              ? h('div', { className: 'dsm-loading' }, t('loading'))
              : visible.length === 0
                ? h('div', { className: 'dsm-empty' },
                  h('strong', null, query ? t('emptyHint') : tab === 'skills' ? t('noSkills') : t('noPlugins')),
                  h('span', null, t('emptyHint')))
                : visible.map(item => tab === 'skills'
                  ? h(SkillCard, { key: item.id, item, t, busy, onEdit: () => openEditor('skill', item), onDelete: () => remove('skill', item.id), onToggle: () => toggleSkill(item), onCopy: () => copySkill(item) })
                  : h(PluginCard, { key: item.id, item, t, busy, onEdit: () => openEditor('plugin', item), onDelete: () => remove('plugin', item.id) }))),
          tab !== 'studio' ? h('div', { className: 'dsm-note' }, tab === 'skills' ? t('skillNote') : t('pluginNote')) : null,
          notice ? h('div', { className: 'dsm-toast', role: 'status' }, notice) : null),
        editor ? h(EditorDialog, { editor, t, busy, onClose: () => { setEditor(null); setError('') }, onSave: save }) : null)
    }

    function EngineStudio({ t }) {
      const [skills, setSkills] = useState([])
      const [platforms, setPlatforms] = useState([])
      const [roots, setRoots] = useState('')
      const [name, setName] = useState('merged-skill')
      const [selected, setSelected] = useState([])
      const [platform, setPlatform] = useState('prompt-only')
      const [status, setStatus] = useState('loading')
      const [message, setMessage] = useState(t('engineStarting'))
      const [error, setError] = useState('')
      const [preview, setPreview] = useState(null)
      const [artifactId, setArtifactId] = useState('')
      const [working, setWorking] = useState(false)

      const refresh = async () => {
        setWorking(true)
        setError('')
        try {
          const [health, skillPage, platformList] = await Promise.all([
            studioApi('/api/health'),
            studioApi('/api/skills?limit=200'),
            studioApi('/api/platforms'),
          ])
          setSkills(skillPage.items ?? [])
          const options = (platformList.items ?? []).filter(item => item.id === 'prompt-only' || item.id === 'generic')
          setPlatforms(options)
          setPlatform(current => options.some(item => item.id === current) ? current : (options[0]?.id ?? 'prompt-only'))
          setStatus('ready')
          setMessage(`${t('engineReady')} · v${health.version}`)
        } catch (reason) {
          setStatus('error')
          setError(String(reason?.message ?? reason))
          setMessage(t('engineUnavailable'))
        } finally {
          setWorking(false)
        }
      }

      useEffect(() => { void refresh() }, [])

      const runScan = async () => {
        const scanRoots = roots.split(/\r?\n/).map(root => root.trim()).filter(Boolean)
        if (scanRoots.length === 0) {
          setError(t('scanRequired'))
          return
        }
        setWorking(true)
        setError('')
        setMessage(t('scanQueued'))
        try {
          const queued = await studioApi('/api/scan', 'POST', { roots: scanRoots })
          await waitForJob(queued.job_id)
          await refresh()
        } catch (reason) {
          setError(String(reason?.message ?? reason))
        } finally {
          setWorking(false)
        }
      }

      const toggleSelected = id => setSelected(current => (
        current.includes(id) ? current.filter(item => item !== id) : [...current, id]
      ))

      const mergePayload = {
        sources: selected,
        name: name.trim() || 'merged-skill',
        strategy: 'keep-all',
        platform: 'generic',
      }

      const runPreview = async () => {
        if (selected.length === 0) {
          setError(t('mergeRequired'))
          return
        }
        setWorking(true)
        setError('')
        try {
          setPreview(await studioApi('/api/preview', 'POST', mergePayload))
          setMessage(t('previewReady'))
        } catch (reason) {
          setError(String(reason?.message ?? reason))
        } finally {
          setWorking(false)
        }
      }

      const runMerge = async () => {
        if (selected.length === 0) {
          setError(t('mergeRequired'))
          return
        }
        setWorking(true)
        setError('')
        setArtifactId('')
        setMessage(t('mergeQueued'))
        try {
          const queued = await studioApi('/api/merge', 'POST', mergePayload)
          const result = await waitForJob(queued.job_id)
          setArtifactId(result.artifact_id ?? '')
          setMessage(t('mergeQueued'))
          setPreview(null)
        } catch (reason) {
          setError(String(reason?.message ?? reason))
        } finally {
          setWorking(false)
        }
      }

      const runExport = async () => {
        if (!artifactId) return
        setWorking(true)
        setError('')
        setMessage(t('exportQueued'))
        try {
          const queued = await studioApi('/api/export', 'POST', {
            artifact_id: artifactId,
            platform,
            mode: 'download',
            profile: 'deepseek',
            length_mode: 'compact',
          })
          const result = await waitForJob(queued.job_id)
          await studioDownload(result.download_url, `${result.name || name}-deepseek.zip`)
          setMessage(t('exportQueued'))
        } catch (reason) {
          setError(String(reason?.message ?? reason))
        } finally {
          setWorking(false)
        }
      }

      return h('section', { className: 'dsm-studio' },
        h('div', { className: 'dsm-studio-head' },
          h('div', null,
            h('h3', null, t('studio')),
            h('p', null, status === 'loading' ? t('engineStarting') : message)),
          h('button', { className: 'dsm-btn', type: 'button', disabled: working, onClick: () => void refresh() }, t('refreshSkills'))),
        status === 'error'
          ? h('div', { className: 'dsm-error', role: 'alert' }, error || t('engineUnavailable'))
          : h(Fragment, null,
            h('label', { className: 'dsm-field' }, t('scanRoots'),
              h('textarea', {
                value: roots,
                rows: 2,
                placeholder: 'C:\\Users\\you\\skills',
                onChange: event => setRoots(event.target.value),
              })),
            h('div', { className: 'dsm-studio-actions' },
              h('button', { className: 'dsm-btn primary', type: 'button', disabled: working || status !== 'ready', onClick: () => void runScan() }, t('scan')),
              h('span', { className: 'dsm-status enabled' }, `${skills.length} ${t('skills')}`)),
            h('div', { className: 'dsm-studio-skills' },
              skills.length === 0
                ? h('div', { className: 'dsm-empty' }, h('strong', null, t('noEngineSkills')))
                : skills.map(skill => h('label', { className: 'dsm-studio-skill', key: skill.id },
                  h('input', {
                    type: 'checkbox',
                    checked: selected.includes(skill.id),
                    onChange: () => toggleSelected(skill.id),
                    disabled: working,
                  }),
                  h('span', null,
                    h('strong', null, skill.name || skill.id),
                    h('small', null, skill.description || skill.path))))),
            h('div', { className: 'dsm-studio-merge' },
              h('label', { className: 'dsm-field' }, t('mergeName'),
                h('input', { value: name, onChange: event => setName(event.target.value), maxLength: 120 })),
              h('label', { className: 'dsm-field' }, t('platform'),
                h('select', { value: platform, onChange: event => setPlatform(event.target.value) },
                  platforms.filter(item => item.id === 'prompt-only' || item.id === 'generic').map(item =>
                    h('option', { value: item.id, key: item.id }, item.label)))),
              h('div', { className: 'dsm-studio-actions' },
                h('span', { className: 'dsm-muted' }, `${t('selected')}: ${selected.length} ${t('sourceCount')}`),
                h('button', { className: 'dsm-btn', type: 'button', disabled: working || selected.length === 0, onClick: () => void runPreview() }, t('previewMerge')),
                h('button', { className: 'dsm-btn primary', type: 'button', disabled: working || selected.length === 0, onClick: () => void runMerge() }, t('createMerge')),
                artifactId ? h('button', { className: 'dsm-btn', type: 'button', disabled: working, onClick: () => void runExport() }, t('exportDeepSeek')) : null)),
            preview ? h('div', { className: 'dsm-preview' },
              h('strong', null, t('previewReady')),
              h('span', null, `${t('sections')}: ${preview.chapters?.length ?? 0}`),
              h('span', null, `${t('warnings')}: ${preview.warnings?.length ?? 0}`)) : null),
        error && status !== 'error' ? h('div', { className: 'dsm-error', role: 'alert' }, error) : null)
    }

    function SkillCard({ item, t, busy, onEdit, onDelete, onToggle, onCopy }) {
      return h('article', { className: 'dsm-card' },
        h('div', { className: 'dsm-card-head' },
          h('h3', null, item.name),
          h('span', { className: `dsm-status${item.enabled ? ' enabled' : ''}` }, item.enabled ? t('enabled') : t('disabled'))),
        h('p', null, item.summary || item.content.slice(0, 140)),
        h('div', { className: 'dsm-tags' }, (item.tags ?? []).map(tag => h('span', { className: 'dsm-tag', key: tag }, tag))),
        h('div', { className: 'dsm-card-actions' },
          h('button', { className: 'dsm-btn', type: 'button', disabled: busy, onClick: onCopy }, t('copy')),
          h('button', { className: 'dsm-btn', type: 'button', disabled: busy, onClick: onEdit }, t('edit')),
          h('button', { className: 'dsm-btn', type: 'button', disabled: busy, onClick: onToggle }, item.enabled ? t('disabled') : t('enabled')),
          h('button', { className: 'dsm-btn danger', type: 'button', disabled: busy, onClick: onDelete }, t('delete'))))
    }

    function PluginCard({ item, t, busy, onEdit, onDelete }) {
      return h('article', { className: 'dsm-card' },
        h('div', { className: 'dsm-card-head' },
          h('h3', null, item.name),
          h('span', { className: `dsm-status${item.status === 'review' ? ' review' : ''}` }, item.status === 'review' ? t('review') : t('saved'))),
        h('p', null, item.summary || item.source || '—'),
        h('div', { className: 'dsm-tags' }, (item.tags ?? []).map(tag => h('span', { className: 'dsm-tag', key: tag }, tag))),
        item.source ? h('a', { className: 'dsm-link', href: item.source, target: '_blank', rel: 'noopener noreferrer' }, t('sourceLabel')) : null,
        h('div', { className: 'dsm-card-actions' },
          h('button', { className: 'dsm-btn', type: 'button', disabled: busy, onClick: onEdit }, t('edit')),
          h('button', { className: 'dsm-btn danger', type: 'button', disabled: busy, onClick: onDelete }, t('delete'))))
    }

    function EditorDialog({ editor, t, busy, onClose, onSave }) {
      const [value, setValue] = useState(editor)
      const isSkill = editor.kind === 'skill'
      const field = (key, label, type = 'input') => h('label', { className: 'dsm-field', key },
        label,
        type === 'textarea'
          ? h('textarea', { value: value[key], onChange: event => setValue(current => ({ ...current, [key]: event.target.value })) })
          : h('input', { value: value[key], onChange: event => setValue(current => ({ ...current, [key]: event.target.value })) }))

      return h('div', { className: 'dsm-overlay', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget) onClose() } },
        h('section', { className: 'dsm-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dsm-dialog-title' },
          h('header', { className: 'dsm-dialog-head' },
            h('h3', { id: 'dsm-dialog-title' }, editor.id ? t('edit') : isSkill ? t('addSkill') : t('addPlugin')),
            h('button', { className: 'dsm-btn', type: 'button', onClick: onClose }, t('close'))),
          h('form', { className: 'dsm-form', onSubmit: event => { event.preventDefault(); void onSave(value) } },
            field('name', t('name')),
            field('summary', t('summary'), 'textarea'),
            isSkill
              ? field('content', t('content'), 'textarea')
              : h(Fragment, null,
                field('source', t('source')),
                h('label', { className: 'dsm-field' }, t('status'),
                  h('select', { value: value.status, onChange: event => setValue(current => ({ ...current, status: event.target.value })) },
                    h('option', { value: 'saved' }, t('saved')),
                    h('option', { value: 'review' }, t('review'))))),
            field('tagsText', t('tags')),
            h('div', { className: 'dsm-form-actions' },
              h('button', { className: 'dsm-btn', type: 'button', onClick: onClose }, t('cancel')),
              h('button', { className: 'dsm-btn primary', type: 'submit', disabled: busy }, t('save')))))
      )
    }

    function apply(ctx) {
      const t = ctx.locale.bind(NS)
      ctx.effect(() => ctx.locale.register(NS, { zh: DICT.zh, en: DICT.en }), 'dsh-skill-manager: dictionaries')
      ctx.effect(() => {
        const style = document.createElement('style')
        style.setAttribute('data-plugin', 'dsh-skill-manager')
        style.textContent = CSS
        document.head.appendChild(style)
        return () => style.remove()
      }, 'dsh-skill-manager: styles')

      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'dsh-skill-manager',
        order: 42,
        label: () => t('nav'),
        locale: NS,
      }, () => h(ManagerPage, { t })))
    }

    exports.apply = apply
    exports.inject = inject
    exports.name = 'dsh-skill-manager'
    return module.exports
  },
})
