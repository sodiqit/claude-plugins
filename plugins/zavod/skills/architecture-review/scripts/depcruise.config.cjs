module.exports = {
    forbidden: [
        { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
        { name: 'no-folder-circular', severity: 'error', scope: 'folder', from: {}, to: { circular: true } },
        { name: 'not-to-unresolvable', severity: 'error', from: {}, to: { couldNotResolve: true } },
    ],
    options: {
        doNotFollow: { path: '(^|/)node_modules/' },
        exclude: { path: '(^|/)(node_modules|dist|build|coverage|out-tsc|\\.nx|\\.next|\\.turbo)/|\\.d\\.[cm]?ts$' },
        tsPreCompilationDeps: true,
        metrics: true,
        skipAnalysisNotInRules: true,
        enhancedResolveOptions: {
            exportsFields: ['exports'],
            conditionNames: ['import', 'require', 'node', 'default', 'types'],
            mainFields: ['module', 'main', 'types', 'typings'],
        },
    },
};
