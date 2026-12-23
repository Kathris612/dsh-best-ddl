window.__ModuleLoader__.load({
  id: 'dsh-best-ddl',
  factory(require) {
    'use strict'

    const React = require('react')
    const { useEffect, useRef, useState } = React
    const h = React.createElement

    /** Dictionary namespace owned by this plugin. */
    const NS = 'bestDdl'
    /** The id shared by the sidebar entry and the main panel it opens. */
    const PANEL_ID = 'dsh-best-ddl'
    /** Relative Fetch route mounted by the Host half. */
    const ROUTE = 'api/dsh-best-ddl/data'
    const MAX_ITEMS = 2000
    const MAX_TEXT = 500
    const HINT_KEY = 'dsh-best-ddl.hint'

    const EN = {
      panel: 'Deadlines',
      title: 'dsh-best ddl',
      intro: 'A two-column deadline event table. Events sort automatically by urgency and are saved on this computer.',
      leave: 'Back to conversation',
      fileTitle: 'Deadline event table',
      itemCount: '{n} items',
      updatedAt: 'Updated {time}',
      notSaved: 'Not saved yet',
      autosave: 'Saved automatically',
      saving: 'Saving…',
      saveFailed: 'Save failed',
      hint: 'Pick Always or Not urgent in the date box. Long-term, dated, and not-urgent events are grouped automatically; colors show how urgent an event is.',
      gotIt: 'Got it',
      colDate: 'Deadline',
      colText: 'Event details',
      colDelete: 'Delete',
      pickDate: 'Pick a date',
      always: 'Always',
      casual: 'Not urgent',
      chooseDate: 'Pick a date',
      textPlaceholder: 'Describe this event',
      eventDetails: 'Event details',
      deleteEvent: 'Delete this event',
      delete: 'Delete',
      loading: 'Loading saved events…',
      empty: 'No events yet. Use “+ Add one” below to start.',
      countTotal: '{n} items',
      countOverdue: '{n} overdue',
      countSoon: '{n} due in 3 days',
      statusAlways: 'Long-term',
      statusCasual: 'Not urgent',
      overdue: 'Overdue {n} days',
      dueToday: 'Due today',
      daysLeft: 'Left {n} days',
      daysAway: 'In {n} days',
      add: '+ Add one',
      exportCsv: 'Export CSV',
      print: 'Print',
      backup: 'Back up JSON',
      restore: 'Import JSON',
      deleted: 'Deleted one event',
      undo: 'Undo',
      nothingToExport: 'There are no events to export yet',
      csvExported: 'CSV exported',
      exportFailed: 'Export failed',
      nothingToBackup: 'There are no events to back up yet',
      backupExported: 'JSON backup exported',
      backupFailed: 'Backup failed',
      importInvalid: 'The file does not contain an event list',
      importEmpty: 'The file contains no events',
      importConfirm: 'Importing will replace the current {n} events. Continue?',
      imported: 'Imported {n} events',
      importFailed: 'Import failed: {error}',
      loadFailed: 'Saved events could not be loaded. Check that DSH is still running, then retry.',
      loadCorrupt: 'The saved deadline file is damaged and was not loaded. Retry, or start a new list to keep the old file as a backup.',
      retry: 'Retry',
      startFresh: 'Start a new list',
      startFreshConfirm: 'Starting a new list will rename the existing data file as a backup and create an empty list. Continue?',
      startFreshDone: 'Started a new empty list',
      limitReached: 'The list is full (2000 events).',
      saveError: 'Could not save the changes. Check that DSH is still running.',
      today: 'Today',
      yesterday: 'Yesterday',
    }

    const ZH = {
      panel: '截止日期',
      title: 'dsh-best ddl',
      intro: '两列截止日期事件表，新增后自动按紧迫程度排序，数据保存在这台电脑上。',
      leave: '返回对话',
      fileTitle: '截止日期事件表',
      itemCount: '{n} 项',
      updatedAt: '更新于 {time}',
      notSaved: '尚未保存',
      autosave: '自动保存',
      saving: '保存中…',
      saveFailed: '保存失败',
      hint: '点日期框可选「总是 / 不急」；三类自动分区排好，颜色一眼看出轻重。',
      gotIt: '知道了',
      colDate: '截止日期',
      colText: '事件详情',
      colDelete: '删除',
      pickDate: '选择日期',
      always: '总是',
      casual: '不急',
      chooseDate: '选择日期',
      textPlaceholder: '写清这件事',
      eventDetails: '事件详情',
      deleteEvent: '删除这条事件',
      delete: '删除',
      loading: '正在读取已保存的事件…',
      empty: '还没有事件，点下面的「+ 添加一条」开始。',
      countTotal: '共 {n} 条',
      countOverdue: '逾期 {n}',
      countSoon: '3 天内 {n}',
      statusAlways: '长期有效',
      statusCasual: '暂不着急',
      overdue: '逾期 {n} 天',
      dueToday: '今天到期',
      daysLeft: '剩 {n} 天',
      daysAway: '{n} 天后',
      add: '+ 添加一条',
      exportCsv: '导出 CSV',
      print: '打印',
      backup: '备份 JSON',
      restore: '导入 JSON',
      deleted: '已删除一条',
      undo: '撤销',
      nothingToExport: '还没有可导出的事件',
      csvExported: '已导出 CSV',
      exportFailed: '导出失败',
      nothingToBackup: '还没有可备份的事件',
      backupExported: '已导出 JSON 备份',
      backupFailed: '备份失败',
      importInvalid: '文件内容不是事件列表',
      importEmpty: '文件里没有事件',
      importConfirm: '导入会覆盖当前的 {n} 条事件，确定继续吗？',
      imported: '已导入 {n} 条',
      importFailed: '导入失败：{error}',
      loadFailed: '读取已保存事件失败，请确认 DSH 仍在运行后重试。',
      loadCorrupt: '已保存的数据文件损坏，未载入。可以重试，或开始新列表（旧文件会改名保留为备份）。',
      retry: '重试',
      startFresh: '开始新列表',
      startFreshConfirm: '开始新列表会把现有数据文件改名保留为备份，并创建空列表。确定继续吗？',
      startFreshDone: '已开始新的空列表',
      limitReached: '已达到 2000 条上限。',
      saveError: '保存失败，请确认 DSH 仍在运行。',
      today: '今天',
      yesterday: '昨天',
    }

    const CSS = [
      /* Page frame: the main column scrolls, the inner column is centred. */
      '.ddl-root{display:flex;flex-direction:column;box-sizing:border-box;height:100%;overflow-y:auto;',
      'padding:0 clamp(16px,4vw,48px) 44px;color:var(--dsw-alias-label-primary);',
      'background:var(--dsw-alias-bg-base);font-size:14px;line-height:22px;}',
      '.ddl-inner{display:flex;flex-direction:column;gap:16px;width:100%;max-width:960px;margin:0 auto;}',
      '.ddl-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding-top:28px;}',
      "[data-platform='darwin'] .ddl-head{padding-top:calc(28px + var(--dsh-frame-top-clearance,0px));}",
      '.ddl-heading{display:flex;flex-direction:column;gap:4px;min-width:0;}',
      '.ddl-title{margin:0;font-size:20px;font-weight:500;line-height:28px;}',
      '.ddl-intro{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);}',
      '.ddl-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;',
      'padding:0 12px;border:0.5px solid transparent;border-radius:var(--dsw-radius-md,8px);',
      'background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;',
      'line-height:20px;white-space:nowrap;cursor:pointer;}',
      '.ddl-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid ',
      'var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:2px;}',
      '@media (hover:hover){.ddl-btn:not([disabled]):hover{background:var(--dsw-alias-interactive-bg-hover,',
      'var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-primary);}}',
      '.ddl-btn[disabled]{opacity:.5;cursor:default;}',
      '.ddl-btn-outline{border-color:var(--dsw-alias-border-l2);}',
      '.ddl-btn-primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);',
      'color:var(--dsw-alias-label-primary-foreground,#fff);font-weight:600;}',
      '@media (hover:hover){.ddl-btn-primary:not([disabled]):hover{background:var(--dsw-alias-brand-primary);',
      'color:var(--dsw-alias-label-primary-foreground,#fff);opacity:.9;}}',
      '.ddl-leave{flex:none;}',
      /* Table card. */
      '.ddl-card{overflow:hidden;border:0.5px solid var(--dsw-alias-border-l2);',
      'border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-layer-1);}',
      '.ddl-filehead{display:flex;align-items:center;gap:12px;padding:14px;',
      'border-bottom:0.5px solid var(--dsw-alias-border-l1);}',
      '.ddl-badge{width:42px;height:42px;flex:none;display:grid;place-items:center;',
      'border-radius:var(--dsw-radius-md,10px);background:var(--dsw-alias-bg-layer-2);',
      'color:var(--dsw-alias-brand-primary);}',
      '.ddl-finfo{flex:1 1 auto;min-width:0;}',
      '.ddl-fname{font-size:15px;font-weight:600;line-height:22px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.ddl-fsub{margin-top:2px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;',
      'line-height:16px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;}',
      '.ddl-fsub .ddl-sep{opacity:.55;}',
      '.ddl-live{flex:none;display:flex;align-items:center;gap:5px;font-size:11.5px;line-height:16px;',
      'color:var(--dsw-alias-label-secondary);white-space:nowrap;}',
      '.ddl-live i{width:6px;height:6px;border-radius:50%;display:inline-block;',
      'background:var(--dsw-alias-state-success-primary);}',
      ".ddl-live[data-state='saving'] i{background:var(--dsw-alias-state-warn-primary);}",
      ".ddl-live[data-state='failed'] i{background:var(--dsw-alias-state-error-primary);}",
      /* Hint strip. */
      '.ddl-hint{display:flex;align-items:center;gap:10px;padding:8px 14px;font-size:12.5px;line-height:18px;',
      'color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);',
      'border-bottom:0.5px solid var(--dsw-alias-border-l1);}',
      '.ddl-hint p{margin:0;flex:1 1 auto;}',
      '.ddl-hint-ok{flex:none;height:26px;padding:0 11px;border:0.5px solid var(--dsw-alias-border-l2);',
      'border-radius:999px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);',
      'font:inherit;font-size:12px;cursor:pointer;}',
      /* Table. */
      '.ddl-table{width:100%;border-collapse:collapse;table-layout:fixed;}',
      '.ddl-table th{text-align:left;font-size:12.5px;font-weight:600;line-height:18px;',
      'color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);',
      'padding:9px 8px;border-bottom:0.5px solid var(--dsw-alias-border-l1);}',
      '.ddl-th-date{width:41%;padding-left:14px;}',
      '.ddl-th-del{width:42px;}',
      '.ddl-row{border-bottom:0.5px solid var(--dsw-alias-border-l1);}',
      '.ddl-row:last-child{border-bottom:0;}',
      '.ddl-td{padding:6px 7px;vertical-align:top;}',
      '.ddl-td-date{padding-left:10px;}',
      '.ddl-td-del{padding:6px 4px 6px 0;text-align:center;}',
      '.ddl-row[data-cat="always"]{--ddl-cat:var(--dsw-alias-brand-primary);--ddl-cat-text:var(--dsw-alias-brand-primary);}',
      '.ddl-row[data-cat="red"]{--ddl-cat:var(--dsw-alias-state-error-primary);--ddl-cat-text:var(--dsw-alias-state-error-primary);}',
      '.ddl-row[data-cat="yellow"]{--ddl-cat:var(--dsw-alias-state-warn-primary);--ddl-cat-text:var(--dsw-alias-state-warn-primary);}',
      '.ddl-row[data-cat="casual"]{--ddl-cat:var(--dsw-alias-state-success-primary);--ddl-cat-text:var(--dsw-alias-state-success-primary);}',
      '.ddl-row[data-cat="none"]{--ddl-cat:var(--dsw-alias-state-idle-primary);--ddl-cat-text:var(--dsw-alias-label-secondary);}',
      '.ddl-box{min-height:40px;border-radius:10px;background:var(--dsw-alias-bg-base);}',
      '.ddl-date-box{box-shadow:inset 0 0 0 1.5px var(--ddl-cat);}',
      '.ddl-text-box{display:flex;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ddl-cat) 42%,transparent);}',
      '.ddl-field-btn{display:flex;align-items:center;gap:7px;width:100%;min-height:38px;padding:0 8px;',
      'border:0;border-radius:10px;background:transparent;font:inherit;font-size:14.5px;',
      'color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer;}',
      '.ddl-field-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid ',
      'var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:1px;}',
      '.ddl-field-btn:active{background:var(--dsw-alias-bg-layer-2);}',
      '.ddl-dot{width:8px;height:8px;flex:none;border-radius:50%;background:var(--ddl-cat);}',
      '.ddl-val{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums;}',
      '.ddl-val.ddl-placeholder{color:var(--dsw-alias-label-secondary);opacity:.75;}',
      '.ddl-chev{flex:none;font-size:11px;line-height:1;color:var(--dsw-alias-label-secondary);opacity:.7;}',
      '.ddl-status{display:block;min-height:15px;padding:3px 3px 1px;font-size:11px;line-height:1.2;color:var(--ddl-cat-text);}',
      '.ddl-cell{display:block;width:100%;min-width:0;border:0;border-radius:10px;background:transparent;',
      'outline:none;resize:none;overflow:hidden;font:inherit;font-size:15px;line-height:1.4;',
      'color:var(--dsw-alias-label-primary);padding:9px 9px 8px;white-space:pre-wrap;word-break:break-word;}',
      '.ddl-cell::placeholder{color:var(--dsw-alias-label-secondary);opacity:.65;}',
      '.ddl-cell:focus{background:var(--dsw-alias-bg-layer-2);}',
      '.ddl-del{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;',
      'border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);',
      'font-size:15px;line-height:1;cursor:pointer;}',
      '.ddl-del:hover{color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-layer-2);}',
      '.ddl-empty-cell{padding:26px 14px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:13px;}',
      '.ddl-td-message{padding:0;}',
      '.ddl-load-error{display:flex;flex-direction:column;align-items:center;gap:10px;padding:26px 14px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:13px;}',
      '.ddl-load-error p{margin:0;max-width:520px;}',
      '.ddl-load-error-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;}',
      '@keyframes ddl-flash{from{background:var(--dsw-alias-bg-layer-2);}to{background:transparent;}}',
      '.ddl-row.ddl-flash{animation:ddl-flash 1.1s ease-out;}',
      /* Date choices. */
      '.ddl-menu{position:fixed;z-index:1000;width:172px;padding:6px;border-radius:12px;',
      'background:var(--dsw-alias-bg-overlay);border:0.5px solid var(--dsw-alias-border-l2);',
      'box-shadow:0 12px 32px rgba(0,0,0,.18);font-size:14px;}',
      '.ddl-menu-item{position:relative;display:flex;align-items:center;gap:9px;width:100%;min-height:42px;',
      'padding:0 10px;border:0;border-radius:8px;background:transparent;font:inherit;text-align:left;',
      'color:var(--dsw-alias-label-primary);cursor:pointer;box-sizing:border-box;}',
      '.ddl-menu-item:hover{background:var(--dsw-alias-bg-layer-2);}',
      '.ddl-menu-item:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid ',
      'var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:-2px;}',
      '.ddl-menu-item[data-active="true"]{background:var(--dsw-alias-bg-layer-2);font-weight:600;}',
      '.ddl-m-dot{width:8px;height:8px;flex:none;border-radius:50%;}',
      '.ddl-m-label{flex:1 1 auto;white-space:nowrap;}',
      '.ddl-m-check{color:var(--dsw-alias-brand-primary);font-size:12px;}',
      '.ddl-menu-date-input{position:absolute;width:1px;height:1px;margin:0;padding:0;border:0;opacity:0;pointer-events:none;}',
      /* Bottom panel. */
      '.ddl-panel{padding:12px 14px 14px;border-top:0.5px solid var(--dsw-alias-border-l1);}',
      '.ddl-count{margin-bottom:10px;font-size:12.5px;line-height:18px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;}',
      '.ddl-actions{display:flex;gap:8px;align-items:stretch;flex-wrap:wrap;}',
      '.ddl-actions .ddl-btn{height:38px;padding:0 14px;}',
      '.ddl-actions .ddl-btn-primary{flex:1 1 160px;}',
      '.ddl-mini{display:flex;gap:18px;justify-content:center;padding:10px 14px 14px;',
      'border-top:0.5px solid var(--dsw-alias-border-l1);font-size:12px;color:var(--dsw-alias-label-secondary);}',
      '.ddl-link{border:0;background:none;color:inherit;font:inherit;font-size:12px;cursor:pointer;padding:0;}',
      '.ddl-link:hover{color:var(--dsw-alias-brand-primary);text-decoration:underline;}',
      '.ddl-link[disabled]{opacity:.5;cursor:default;text-decoration:none;}',
      '.ddl-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:1001;',
      'display:flex;align-items:center;gap:14px;max-width:calc(100vw - 32px);padding:10px 16px;',
      'border-radius:10px;border:0.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);',
      'color:var(--dsw-alias-label-primary);font-size:13.5px;line-height:20px;box-shadow:0 10px 28px rgba(0,0,0,.24);}',
      '.ddl-undo{border:0;background:none;color:var(--dsw-alias-brand-primary);font:inherit;font-size:13.5px;',
      'font-weight:600;cursor:pointer;padding:0;white-space:nowrap;}',
      '.ddl-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}',
      '@media (max-width:560px){',
      '.ddl-root{padding:0 12px 32px;}',
      '.ddl-head{padding-top:18px;}',
      '.ddl-intro{font-size:12.5px;}',
      '.ddl-th-date{width:44%;}',
      '.ddl-field-btn{font-size:13.5px;gap:5px;padding:0 6px;}',
      '.ddl-cell{font-size:14.5px;padding:9px 7px 8px;}',
      '.ddl-actions .ddl-btn{padding:0 10px;font-size:12.5px;}',
      '}',
      '@media (prefers-reduced-motion:reduce){.ddl-row.ddl-flash{animation:none;}}',
      '@media print{',
      '.ddl-head,.ddl-hint,.ddl-panel,.ddl-mini,.ddl-td-del,.ddl-th-del,.ddl-toast,.ddl-menu{display:none !important;}',
      '.ddl-root{height:auto;overflow:visible;padding:0;background:#fff;color:#111;}',
      '.ddl-card{border:0;border-radius:0;background:#fff;}',
      '.ddl-filehead{border-bottom:1px solid #ccc;}',
      '.ddl-live{display:none;}',
      '.ddl-table th{background:#f3f3f3 !important;color:#111;print-color-adjust:exact;-webkit-print-color-adjust:exact;}',
      '.ddl-box{background:#fff;}',
      '.ddl-cell{color:#111;}',
      '}',
    ].join('')

    function pad(value) {
      return String(value).padStart(2, '0')
    }

    function todayStr() {
      const date = new Date()
      return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
    }

    function uid() {
      return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
    }

    function parseDate(value) {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '')
      if (match === null) return null
      const year = Number(match[1])
      const month = Number(match[2])
      const day = Number(match[3])
      const date = new Date(year, month - 1, day)
      if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return null
      }
      return date
    }

    function dayDiff(dateStr) {
      const target = parseDate(dateStr)
      if (target === null) return null
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return Math.round((target.getTime() - today.getTime()) / 86400000)
    }

    function dateText(value) {
      return (value || '').replace(/-/g, '/')
    }

    function normalizeItems(raw) {
      if (!Array.isArray(raw)) return null
      const out = []
      const seen = new Set()
      for (let index = 0; index < raw.length && out.length < MAX_ITEMS; index += 1) {
        const value = raw[index]
        if (value === null || typeof value !== 'object') continue
        const text = typeof value.text === 'string' ? value.text.slice(0, MAX_TEXT) : ''
        const date = parseDate(value.date) !== null ? value.date : ''
        let kind = value.kind
        if (kind !== 'always' && kind !== 'casual' && kind !== 'date') {
          kind = date !== '' ? 'date' : ''
        }
        if (kind === 'date' && date === '') kind = ''
        let id = typeof value.id === 'string' && value.id.trim() !== ''
          ? value.id.trim().slice(0, 64)
          : uid()
        while (seen.has(id)) id = uid()
        seen.add(id)
        const createdAt = Number(value.createdAt)
        out.push({
          id,
          kind,
          date,
          text,
          createdAt: Number.isFinite(createdAt) && createdAt > 0 ? createdAt : Date.now(),
        })
      }
      return out
    }

    function categoryOf(item) {
      if (item.kind === 'always') return 'always'
      if (item.kind === 'casual') return 'casual'
      if (item.kind === 'date' && item.date) {
        const diff = dayDiff(item.date)
        return diff !== null && diff <= 3 ? 'red' : 'yellow'
      }
      return 'none'
    }

    function statusText(item, category, t) {
      if (category === 'always') return t('statusAlways')
      if (category === 'casual') return t('statusCasual')
      if (category !== 'red' && category !== 'yellow') return ''
      const diff = dayDiff(item.date)
      if (diff === null) return ''
      if (diff < 0) return t('overdue', { n: -diff })
      if (diff === 0) return t('dueToday')
      if (diff <= 7) return t('daysLeft', { n: diff })
      return t('daysAway', { n: diff })
    }

    function labelOf(item, t) {
      if (item.kind === 'always') return t('always')
      if (item.kind === 'casual') return t('casual')
      if (item.kind === 'date' && item.date) return dateText(item.date)
      return t('chooseDate')
    }

    function rankOf(item) {
      if (item.kind === 'always') return 0
      if (item.kind === 'date' && item.date) return 1
      if (item.kind === 'casual') return 2
      return 3
    }

    function sortItems(items) {
      return items.slice().sort(function (left, right) {
        const rankLeft = rankOf(left)
        const rankRight = rankOf(right)
        if (rankLeft !== rankRight) return rankLeft - rankRight
        if (rankLeft === 1) {
          const diffLeft = dayDiff(left.date)
          const diffRight = dayDiff(right.date)
          if (diffLeft !== diffRight) {
            return (diffLeft === null ? 1e9 : diffLeft) - (diffRight === null ? 1e9 : diffRight)
          }
        }
        return (left.createdAt || 0) - (right.createdAt || 0)
      })
    }

    function autoGrow(element) {
      if (!element || !element.scrollHeight) return
      element.style.height = 'auto'
      element.style.height = (element.scrollHeight + 2) + 'px'
    }

    function formatTime(timestamp) {
      try {
        return new Date(timestamp).toLocaleString(undefined, {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
      } catch {
        return ''
      }
    }

    function download(content, filename, mime) {
      const blob = new Blob([content], { type: mime })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(function () { URL.revokeObjectURL(url) }, 1000)
    }

    function excelDate(item, t) {
      if (item.kind === 'always') return t('always')
      if (item.kind === 'casual') return t('casual')
      if (item.kind === 'date') return item.date || ''
      return ''
    }

    /* ---------- Sidebar entry glyph ---------- */
    function panelGlyph(size, active) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 20 20',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
      },
        h('rect', {
          x: 2.6, y: 4.4, width: 14.8, height: 12.4, rx: 3,
          stroke: 'currentColor', strokeWidth: 1.3,
          fill: active ? 'currentColor' : 'none', fillOpacity: active ? 0.12 : undefined,
        }),
        h('path', { d: 'M2.8 8.1h14.4', stroke: 'currentColor', strokeWidth: 1.3 }),
        h('path', { d: 'M6.5 2.8v3M13.5 2.8v3', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' }),
        h('circle', { cx: 10, cy: 12.2, r: 2.1, fill: 'currentColor' }),
      )
    }

    function PanelIcon(props) {
      return panelGlyph(typeof props.size === 'number' ? props.size : 18, props.active === true)
    }

    function backGlyph() {
      return h('svg', {
        width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none',
        'aria-hidden': 'true', focusable: 'false',
      },
        h('path', {
          d: 'M10 3.5 5.5 8 10 12.5', stroke: 'currentColor', strokeWidth: 1.5,
          strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      )
    }

    function docGlyph() {
      return h('svg', {
        width: 24, height: 28, viewBox: '0 0 40 48', fill: 'none',
        'aria-hidden': 'true', focusable: 'false',
      },
        h('path', {
          d: 'M6 3h18l9 9v33H6Z', fill: 'none', stroke: 'currentColor',
          strokeWidth: 2, strokeLinejoin: 'round', opacity: 0.7,
        }),
        h('path', {
          d: 'M24 3v9h9', fill: 'none', stroke: 'currentColor',
          strokeWidth: 2, strokeLinejoin: 'round', opacity: 0.7,
        }),
        h('path', {
          d: 'M11 24h17M11 30h17M11 36h11', stroke: 'currentColor',
          strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.9,
        }),
      )
    }

    /** The deadline table page registered under `main`. */
    function DdlPage(props) {
      const t = typeof props.translate === 'function' ? props.translate : key => key
      const cardRef = useRef(null)
      const fileInputRef = useRef(null)
      const addButtonRef = useRef(null)
      const menuDateInputRef = useRef(null)
      const buttonsRef = useRef(new Map())
      const textRefs = useRef(new Map())
      const itemsRef = useRef([])
      const aliveRef = useRef(true)
      const saveTimerRef = useRef(0)
      const changeVersionRef = useRef(0)
      const dirtyRef = useRef(false)
      const toastTimerRef = useRef(0)
      const flashTimerRef = useRef(0)
      const pendingMenuRef = useRef(null)
      const focusAfterDeleteRef = useRef(null)
      const composingRef = useRef(false)

      const [items, setItems] = useState([])
      const [updatedAt, setUpdatedAt] = useState(0)
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState(null)
      const [reloadToken, setReloadToken] = useState(0)
      const [saveState, setSaveState] = useState('saved')
      const [menu, setMenu] = useState(null)
      const [toast, setToast] = useState(null)
      const [flashId, setFlashId] = useState(null)
      const [today, setToday] = useState(todayStr())
      const [showHint, setShowHint] = useState(function () {
        try { return localStorage.getItem(HINT_KEY) !== '1' } catch { return true }
      })

      function showToast(message, onUndo) {
        window.clearTimeout(toastTimerRef.current)
        setToast({ message, onUndo: onUndo || null })
        toastTimerRef.current = window.setTimeout(function () { setToast(null) }, onUndo ? 6000 : 2400)
      }

      function hideToast() {
        window.clearTimeout(toastTimerRef.current)
        setToast(null)
      }

      function flash(id) {
        window.clearTimeout(flashTimerRef.current)
        setFlashId(id)
        flashTimerRef.current = window.setTimeout(function () { setFlashId(null) }, 1200)
      }

      function focusText(id) {
        const field = textRefs.current.get(id)
        if (field) field.focus()
      }

      function dismissHint() {
        setShowHint(false)
        try { localStorage.setItem(HINT_KEY, '1') } catch { /* UI preference only */ }
      }

      function retryLoad() {
        setLoadError(null)
        setReloadToken(function (value) { return value + 1 })
      }

      async function startFresh() {
        if (!loadError || !loadError.corrupt) return
        if (!window.confirm(t('startFreshConfirm'))) return
        setLoading(true)
        setSaveState('saving')
        try {
          const response = await fetch(ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action: 'save', items: [], reset: true }),
          })
          let payload = null
          try { payload = await response.json() } catch { payload = null }
          if (!response.ok || payload === null || payload.ok !== true) {
            throw new Error((payload && payload.error && payload.error.message) || ('HTTP ' + response.status))
          }
          changeVersionRef.current += 1
          itemsRef.current = []
          dirtyRef.current = false
          if (aliveRef.current) {
            setItems([])
            setUpdatedAt(Number(payload.updatedAt) || Date.now())
            setLoadError(null)
            setLoading(false)
            setSaveState('saved')
            showToast(t('startFreshDone'))
          }
        } catch (error) {
          console.warn('[dsh-best-ddl] reset failed:', error)
          if (aliveRef.current) {
            setLoading(false)
            setSaveState('failed')
            showToast(t('saveError'))
          }
        }
      }

      async function persist(next, version) {
        try {
          const response = await fetch(ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action: 'save', items: next }),
          })
          let payload = null
          try { payload = await response.json() } catch { payload = null }
          if (!response.ok || payload === null || payload.ok !== true) {
            throw new Error((payload && payload.error && payload.error.message) || ('HTTP ' + response.status))
          }
          if (payload.count !== next.length) {
            throw new Error('Saved row count did not match')
          }
          if (version === changeVersionRef.current) {
            dirtyRef.current = false
            if (aliveRef.current) {
              setUpdatedAt(Number(payload.updatedAt) || Date.now())
              setSaveState('saved')
            }
          }
        } catch (error) {
          if (version === changeVersionRef.current) {
            if (aliveRef.current) {
              setSaveState('failed')
              showToast(t('saveError'))
            }
          }
          console.warn('[dsh-best-ddl] save failed:', error)
        }
      }

      function applyItems(next, immediate) {
        changeVersionRef.current += 1
        const version = changeVersionRef.current
        itemsRef.current = next
        setItems(next)
        dirtyRef.current = true
        setSaveState('saving')
        window.clearTimeout(saveTimerRef.current)
        if (immediate) {
          void persist(next, version)
        } else {
          saveTimerRef.current = window.setTimeout(function () {
            void persist(itemsRef.current, changeVersionRef.current)
          }, 260)
        }
      }

      function updateItem(id, patch, immediate) {
        const next = itemsRef.current.map(function (item) {
          return item.id === id ? { ...item, ...patch } : item
        })
        applyItems(next, immediate === true)
      }

      function openMenu(id, anchor) {
        const rect = anchor.getBoundingClientRect()
        const width = 172
        const height = 150
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        const left = Math.min(Math.max(8, rect.left), Math.max(8, viewportWidth - width - 8))
        let top = rect.bottom + 6
        if (top + height > viewportHeight - 8) top = Math.max(8, rect.top - height - 6)
        setMenu({ id, left, top })
      }

      function addItem() {
        if (loading || loadError !== null) return
        if (itemsRef.current.length >= MAX_ITEMS) {
          showToast(t('limitReached'))
          return
        }
        const item = { id: uid(), kind: '', date: '', text: '', createdAt: Date.now() }
        pendingMenuRef.current = item.id
        applyItems([...itemsRef.current, item], true)
      }

      function removeItem(id) {
        const current = itemsRef.current
        const index = current.findIndex(function (item) { return item.id === id })
        if (index < 0) return
        const removed = current[index]
        const next = current.slice()
        next.splice(index, 1)
        focusAfterDeleteRef.current = { index: Math.min(index, next.length - 1) }
        applyItems(next, true)
        showToast(t('deleted'), function () {
          applyItems([...itemsRef.current, removed], true)
          flash(removed.id)
        })
      }

      function exportCsv() {
        const list = sortItems(itemsRef.current)
        if (list.length === 0) { showToast(t('nothingToExport')); return }
        const esc = function (value) {
          const safe = /^[=+\-@\t\r]/.test(value) ? "'" + value : value
          return /[",\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe
        }
        const lines = [t('colDate') + ',' + t('colText')]
        for (const item of list) {
          lines.push(esc(excelDate(item, t)) + ',' + esc(item.text || ''))
        }
        try {
          download('\uFEFF' + lines.join('\r\n'), 'dsh-best-ddl.csv', 'text/csv;charset=utf-8')
          showToast(t('csvExported'))
        } catch (error) {
          console.warn('[dsh-best-ddl] CSV export failed:', error)
          showToast(t('exportFailed'))
        }
      }

      function backup() {
        const list = sortItems(itemsRef.current)
        if (list.length === 0) { showToast(t('nothingToBackup')); return }
        try {
          download(JSON.stringify(list, null, 2), 'dsh-best-ddl-backup.json', 'application/json')
          showToast(t('backupExported'))
        } catch (error) {
          console.warn('[dsh-best-ddl] backup failed:', error)
          showToast(t('backupFailed'))
        }
      }

      function handleImport(event) {
        const input = event.target
        const file = input.files && input.files[0]
        if (!file) return
        if (loading || loadError !== null) {
          input.value = ''
          return
        }
        file.text().then(function (text) {
          let parsed
          try { parsed = JSON.parse(text) } catch { throw new Error(t('importInvalid')) }
          const data = normalizeItems(parsed)
          if (data === null) throw new Error(t('importInvalid'))
          if (data.length === 0) throw new Error(t('importEmpty'))
          if (itemsRef.current.length > 0 && !window.confirm(t('importConfirm', { n: itemsRef.current.length }))) {
            return
          }
          applyItems(data, true)
          showToast(t('imported', { n: data.length }))
        }).catch(function (error) {
          const message = error && error.message ? error.message : t('importInvalid')
          showToast(t('importFailed', { error: message }))
        }).finally(function () {
          input.value = ''
        })
      }

      /* Load the saved list when the page mounts or the user retries. */
      useEffect(function () {
        let cancelled = false
        setLoading(true)
        setLoadError(null)
        fetch(ROUTE, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: 'load' }),
        }).then(async function (response) {
          let payload = null
          try { payload = await response.json() } catch { payload = null }
          if (!response.ok || payload === null || payload.ok !== true) {
            const error = new Error((payload && payload.error && payload.error.message) || ('HTTP ' + response.status))
            if (payload && payload.error && payload.error.code) error.code = payload.error.code
            throw error
          }
          return payload
        }).then(function (payload) {
          if (cancelled) return
          const normalized = normalizeItems(payload.items)
          if (normalized === null) {
            const error = new Error('The saved list is not an array')
            error.code = 'CORRUPT_DATA'
            throw error
          }
          itemsRef.current = normalized
          setItems(normalized)
          setUpdatedAt(Number(payload.updatedAt) || 0)
          setSaveState('saved')
          setLoading(false)
        }).catch(function (error) {
          if (cancelled) return
          console.warn('[dsh-best-ddl] load failed:', error)
          setLoading(false)
          setItems([])
          const corrupt = error && error.code === 'CORRUPT_DATA'
          setLoadError({
            corrupt,
            message: corrupt ? t('loadCorrupt') : t('loadFailed'),
          })
          setSaveState('failed')
        })
        return function () { cancelled = true }
      }, [reloadToken])

      /* Flush a pending debounce and clean up timers when leaving the panel. */
      useEffect(function () {
        aliveRef.current = true
        const onPageHide = function () {
          if (!dirtyRef.current) return
          const payload = JSON.stringify({ action: 'save', items: itemsRef.current })
          if (payload.length >= 60000) return
          try {
            fetch(ROUTE, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: payload,
              keepalive: true,
            }).catch(function () { /* page is leaving */ })
          } catch { /* page is leaving */ }
        }
        window.addEventListener('pagehide', onPageHide)
        return function () {
          window.removeEventListener('pagehide', onPageHide)
          aliveRef.current = false
          window.clearTimeout(saveTimerRef.current)
          window.clearTimeout(toastTimerRef.current)
          window.clearTimeout(flashTimerRef.current)
          if (dirtyRef.current) {
            const payload = JSON.stringify({ action: 'save', items: itemsRef.current })
            try {
              fetch(ROUTE, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: payload,
                keepalive: payload.length < 60000,
              }).catch(function () { /* best effort while unmounting */ })
            } catch { /* best effort while unmounting */ }
          }
        }
      }, [])

      useEffect(function () {
        const timer = window.setInterval(function () {
          const now = todayStr()
          setToday(function (previous) { return previous === now ? previous : now })
        }, 30000)
        return function () { window.clearInterval(timer) }
      }, [])

      /* Keep auto-growing rows sized after every state change and resize. */
      useEffect(function () {
        if (!cardRef.current) return
        cardRef.current.querySelectorAll('textarea.ddl-cell').forEach(autoGrow)
      }, [items, loading])

      useEffect(function () {
        const onResize = function () {
          if (!cardRef.current) return
          cardRef.current.querySelectorAll('textarea.ddl-cell').forEach(autoGrow)
        }
        window.addEventListener('resize', onResize)
        return function () { window.removeEventListener('resize', onResize) }
      }, [])

      /* Open the date chooser for a freshly added row once it has rendered. */
      useEffect(function () {
        if (loading) return
        const id = pendingMenuRef.current
        if (!id) return
        pendingMenuRef.current = null
        const button = buttonsRef.current.get(id)
        if (button) {
          button.focus()
          openMenu(id, button)
        }
      }, [items, loading])

      /* After a deletion, keep keyboard focus inside the table or on Add. */
      useEffect(function () {
        const target = focusAfterDeleteRef.current
        if (!target) return
        focusAfterDeleteRef.current = null
        const rows = cardRef.current ? cardRef.current.querySelectorAll('tr.ddl-row') : []
        const row = rows[Math.min(target.index, rows.length - 1)] || rows[rows.length - 1]
        if (row) {
          const button = row.querySelector('button.ddl-del')
          if (button) { button.focus(); return }
        }
        if (addButtonRef.current) addButtonRef.current.focus()
      }, [items])

      /* Close the chooser on outside press, scroll, resize, or Escape. */
      useEffect(function () {
        if (menu === null) return undefined
        const onPointerDown = function (event) {
          const target = event.target
          if (target && typeof target.closest === 'function') {
            if (target.closest('.ddl-menu') || target.closest('.ddl-field-btn')) return
          }
          setMenu(null)
        }
        const onScroll = function () { setMenu(null) }
        const onResize = function () { setMenu(null) }
        const onKey = function (event) {
          if (event.key !== 'Escape') return
          const id = menu.id
          setMenu(null)
          const trigger = buttonsRef.current.get(id)
          if (trigger) trigger.focus()
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        window.addEventListener('scroll', onScroll, true)
        window.addEventListener('resize', onResize)
        document.addEventListener('keydown', onKey)
        return function () {
          document.removeEventListener('pointerdown', onPointerDown, true)
          window.removeEventListener('scroll', onScroll, true)
          window.removeEventListener('resize', onResize)
          document.removeEventListener('keydown', onKey)
        }
      }, [menu])

      const sorted = sortItems(items)
      let overdueCount = 0
      let soonCount = 0
      for (const item of items) {
        if (item.kind !== 'date' || !item.date) continue
        const diff = dayDiff(item.date)
        if (diff === null) continue
        if (diff < 0) overdueCount += 1
        else if (diff <= 3) soonCount += 1
      }
      /* `today` is read here so a midnight change re-renders urgency labels. */
      const summary = t('countTotal', { n: items.length })
        + (overdueCount > 0 ? ' · ' + t('countOverdue', { n: overdueCount }) : '')
        + (soonCount > 0 ? ' · ' + t('countSoon', { n: soonCount }) : '')
        + (today === '' ? '' : '')
      const updatedLabel = updatedAt > 0
        ? t('updatedAt', { time: formatTime(updatedAt) })
        : t('notSaved')
      const saveLabel = saveState === 'saving'
        ? t('saving')
        : saveState === 'failed'
          ? t('saveFailed')
          : t('autosave')

      function renderMenu() {
        if (menu === null) return null
        const item = items.find(function (row) { return row.id === menu.id })
        if (!item) return null
        const kindItem = function (kind, label, color) {
          const active = item.kind === kind
          return h('button', {
            type: 'button',
            className: 'ddl-menu-item',
            role: 'menuitemradio',
            'aria-checked': active ? 'true' : 'false',
            'data-active': active ? 'true' : undefined,
            onClick: function () {
              setMenu(null)
              updateItem(item.id, { kind }, true)
              focusText(item.id)
            },
          },
            h('span', { className: 'ddl-m-dot', style: { background: color } }),
            h('span', { className: 'ddl-m-label' }, label),
            active ? h('span', { className: 'ddl-m-check', 'aria-hidden': 'true' }, '✓') : null,
          )
        }
        const dateActive = item.kind === 'date'
        return h('div', {
          className: 'ddl-menu',
          role: 'menu',
          style: { left: menu.left + 'px', top: menu.top + 'px' },
          onKeyDown: function (event) {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return
            const buttons = Array.from(event.currentTarget.querySelectorAll('button.ddl-menu-item'))
            if (buttons.length === 0) return
            event.preventDefault()
            const index = buttons.indexOf(document.activeElement)
            let next = index
            if (event.key === 'Home') next = 0
            else if (event.key === 'End') next = buttons.length - 1
            else if (index < 0) next = 0
            else next = (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
            buttons[next].focus()
          },
        },
          h('button', {
            type: 'button',
            className: 'ddl-menu-item',
            role: 'menuitemradio',
            'aria-checked': dateActive ? 'true' : 'false',
            'data-active': dateActive ? 'true' : undefined,
            onClick: function () {
              const input = menuDateInputRef.current
              if (!input) return
              try {
                if (typeof input.showPicker === 'function') input.showPicker()
                else input.click()
              } catch {
                try { input.focus(); input.click() } catch { /* picker unavailable */ }
              }
            },
          },
            h('span', { className: 'ddl-m-label' }, t('pickDate')),
            dateActive ? h('span', { className: 'ddl-m-check', 'aria-hidden': 'true' }, '✓') : null,
          ),
          h('input', {
            ref: menuDateInputRef,
            type: 'date',
            className: 'ddl-menu-date-input',
            tabIndex: -1,
            'aria-hidden': 'true',
            value: item.date || '',
            onChange: function (event) {
              const value = event.target.value
              if (!value) return
              setMenu(null)
              updateItem(item.id, { kind: 'date', date: value }, true)
              focusText(item.id)
            },
          }),
          kindItem('always', t('always'), 'var(--dsw-alias-brand-primary)'),
          kindItem('casual', t('casual'), 'var(--dsw-alias-state-success-primary)'),
        )
      }

      function renderRow(item) {
        const category = categoryOf(item)
        const label = labelOf(item, t)
        const isMenuOpen = menu !== null && menu.id === item.id
        return h('tr', {
          key: item.id,
          className: 'ddl-row' + (flashId === item.id ? ' ddl-flash' : ''),
          'data-id': item.id,
          'data-cat': category,
        },
          h('td', { className: 'ddl-td ddl-td-date' },
            h('div', { className: 'ddl-box ddl-date-box' },
              h('button', {
                type: 'button',
                className: 'ddl-field-btn',
                'aria-haspopup': 'true',
                'aria-expanded': isMenuOpen ? 'true' : 'false',
                'aria-label': t('colDate') + ': ' + label,
                ref: function (element) {
                  if (element) buttonsRef.current.set(item.id, element)
                  else buttonsRef.current.delete(item.id)
                },
                onClick: function (event) {
                  event.stopPropagation()
                  if (isMenuOpen) { setMenu(null); return }
                  openMenu(item.id, event.currentTarget)
                },
              },
                h('span', { className: 'ddl-dot', 'aria-hidden': 'true' }),
                h('span', { className: 'ddl-val' + (label === t('chooseDate') ? ' ddl-placeholder' : '') }, label),
                h('span', { className: 'ddl-chev', 'aria-hidden': 'true' }, '▾'),
              ),
            ),
            h('span', { className: 'ddl-status' }, statusText(item, category, t)),
          ),
          h('td', { className: 'ddl-td ddl-td-text' },
            h('div', { className: 'ddl-box ddl-text-box' },
              h('textarea', {
                className: 'ddl-cell',
                rows: 1,
                value: item.text,
                maxLength: MAX_TEXT,
                placeholder: t('textPlaceholder'),
                'aria-label': t('eventDetails'),
                ref: function (element) {
                  if (element) textRefs.current.set(item.id, element)
                  else textRefs.current.delete(item.id)
                },
                onChange: function (event) {
                  updateItem(item.id, { text: event.target.value }, false)
                  autoGrow(event.currentTarget)
                },
                onCompositionStart: function () { composingRef.current = true },
                onCompositionEnd: function () { composingRef.current = false },
                onKeyDown: function (event) {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    if (composingRef.current
                      || (event.nativeEvent && (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229))) {
                      return
                    }
                    event.preventDefault()
                    const list = sortItems(itemsRef.current)
                    const index = list.findIndex(function (row) { return row.id === item.id })
                    const next = list[index + 1]
                    if (next) focusText(next.id)
                  }
                },
              }),
            ),
          ),
          h('td', { className: 'ddl-td ddl-td-del' },
            h('button', {
              type: 'button',
              className: 'ddl-del',
              title: t('delete'),
              'aria-label': t('deleteEvent'),
              onClick: function () { removeItem(item.id) },
            }, '✕'),
          ),
        )
      }

      return h('div', { className: 'ddl-root', 'data-panel': PANEL_ID },
        h('style', null, CSS),
        h('div', { className: 'ddl-inner' },
          h('header', { className: 'ddl-head', 'data-window-drag': '' },
            h('div', { className: 'ddl-heading' },
              h('h1', { className: 'ddl-title' }, t('title')),
              h('p', { className: 'ddl-intro' }, t('intro')),
            ),
            h('button', {
              type: 'button',
              className: 'ddl-btn ddl-btn-outline ddl-leave',
              title: t('leave'),
              'aria-label': t('leave'),
              onClick: function () { if (typeof props.leave === 'function') props.leave() },
            }, backGlyph(), h('span', null, t('leave'))),
          ),
          h('section', { className: 'ddl-card', ref: cardRef },
            h('div', { className: 'ddl-filehead' },
              h('span', { className: 'ddl-badge', 'aria-hidden': 'true' }, docGlyph()),
              h('div', { className: 'ddl-finfo' },
                h('div', { className: 'ddl-fname' }, t('fileTitle')),
                h('div', { className: 'ddl-fsub' },
                  h('span', null, t('itemCount', { n: items.length })),
                  h('span', { className: 'ddl-sep', 'aria-hidden': 'true' }, '·'),
                  h('span', null, updatedLabel),
                ),
              ),
              h('span', { className: 'ddl-live', 'data-state': saveState },
                h('i', { 'aria-hidden': 'true' }),
                saveLabel,
              ),
            ),
            showHint
              ? h('div', { className: 'ddl-hint' },
                h('p', null, t('hint')),
                h('button', { type: 'button', className: 'ddl-hint-ok', onClick: dismissHint }, t('gotIt')),
              )
              : null,
            h('div', { className: 'ddl-table-wrap' },
              h('table', { className: 'ddl-table', 'aria-label': t('fileTitle') },
                h('caption', { className: 'ddl-sr' }, t('intro')),
                h('thead', null,
                  h('tr', null,
                    h('th', { className: 'ddl-th-date', scope: 'col' }, t('colDate')),
                    h('th', { scope: 'col' }, t('colText')),
                    h('th', { className: 'ddl-th-del', scope: 'col' }, h('span', { className: 'ddl-sr' }, t('colDelete'))),
                  ),
                ),
                h('tbody', null,
                  loading
                    ? h('tr', null, h('td', { className: 'ddl-empty-cell', colSpan: 3 }, t('loading')))
                    : loadError !== null
                      ? h('tr', null,
                        h('td', { className: 'ddl-td-message', colSpan: 3 },
                          h('div', { className: 'ddl-load-error', role: 'alert' },
                            h('p', null, loadError.message),
                            h('div', { className: 'ddl-load-error-actions' },
                              h('button', {
                                type: 'button',
                                className: 'ddl-btn ddl-btn-outline',
                                onClick: retryLoad,
                              }, t('retry')),
                              loadError.corrupt
                                ? h('button', {
                                  type: 'button',
                                  className: 'ddl-btn ddl-btn-outline',
                                  onClick: startFresh,
                                }, t('startFresh'))
                                : null,
                            ),
                          ),
                        ),
                      )
                      : sorted.length === 0
                        ? h('tr', null, h('td', { className: 'ddl-empty-cell', colSpan: 3 }, t('empty')))
                        : sorted.map(renderRow),
                ),
              ),
            ),
            h('div', { className: 'ddl-panel' },
              h('div', { className: 'ddl-count' }, summary),
              h('div', { className: 'ddl-actions' },
                h('button', {
                  ref: addButtonRef,
                  type: 'button',
                  className: 'ddl-btn ddl-btn-primary',
                  disabled: loading || loadError !== null || items.length >= MAX_ITEMS,
                  title: items.length >= MAX_ITEMS ? t('limitReached') : undefined,
                  onClick: addItem,
                }, t('add')),
                h('button', { type: 'button', className: 'ddl-btn ddl-btn-outline', onClick: exportCsv }, t('exportCsv')),
                h('button', {
                  type: 'button',
                  className: 'ddl-btn ddl-btn-outline',
                  onClick: function () { try { window.print() } catch { /* print may be unavailable */ } },
                }, t('print')),
              ),
            ),
            h('div', { className: 'ddl-mini' },
              h('button', { type: 'button', className: 'ddl-link', onClick: backup }, t('backup')),
              h('button', {
                type: 'button',
                className: 'ddl-link',
                disabled: loading || loadError !== null,
                onClick: function () { if (fileInputRef.current) fileInputRef.current.click() },
              }, t('restore')),
              h('input', {
                ref: fileInputRef,
                type: 'file',
                accept: '.json,application/json',
                style: { display: 'none' },
                onChange: handleImport,
              }),
            ),
          ),
        ),
        menu !== null ? renderMenu() : null,
        toast !== null
          ? h('div', { className: 'ddl-toast', role: 'status', 'aria-live': 'polite' },
            h('span', null, toast.message),
            toast.onUndo
              ? h('button', {
                type: 'button',
                className: 'ddl-undo',
                onClick: function () {
                  const undo = toast.onUndo
                  hideToast()
                  if (undo) undo()
                },
              }, t('undo'))
              : null,
          )
          : null,
      )
    }

    /** Register the dictionaries, the sidebar entry and the page it opens. */
    function apply(ctx) {
      ctx.effect(function () {
        const english = ctx.locale.register(NS, 'en', EN)
        const chinese = ctx.locale.register(NS, 'zh', ZH)
        return function () {
          english()
          chinese()
        }
      }, 'dsh-best-ddl: dictionaries')

      const t = ctx.locale.bind(NS)

      ctx.slots.inject('sidebar.panellist', function () {
        return ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 40,
          label: function () { return t('panel') },
          locale: NS,
        }, PanelIcon)
      })

      ctx.slots.inject('main', function () {
        return ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: function () {
            return {
              translate: t,
              leave: function () { ctx.layout.selectPanel(null) },
            }
          },
        }, DdlPage)
      })

      /* Unload while this page is open: leave the panel only if it is ours. */
      ctx.effect(function () {
        return function () {
          try {
            const panelInfo = ctx.layout.panelInfo
            if (typeof panelInfo?.getSnapshot !== 'function') return
            const info = panelInfo.getSnapshot()
            if (info.activePanelId === PANEL_ID) ctx.layout.selectPanel(null)
          } catch (failure) {
            console.error('[dsh-best-ddl] could not release the main panel:', failure)
          }
        }
      }, 'dsh-best-ddl: release panel')
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply,
    }
  },
})
