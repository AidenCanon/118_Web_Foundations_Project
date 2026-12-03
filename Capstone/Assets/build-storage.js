const BuildStorage = {
    key: 'capstone.pcBuilds',

    read() {
        const saved = localStorage.getItem(this.key);
        if (saved === null) return [];

        const builds = JSON.parse(saved);
        if (!Array.isArray(builds) || builds.some(build =>
            !build || typeof build !== 'object' || Array.isArray(build) ||
            ['build', 'parts', 'model'].some(field =>
                typeof build[field] !== 'string' || !build[field].trim()) ||
            typeof build.price !== 'number' || !Number.isFinite(build.price) || build.price < 0 ||
            (build.budget !== undefined && build.budget !== null &&
                (typeof build.budget !== 'number' || !Number.isFinite(build.budget) ||
                    build.budget < 0))
        )) {
            throw new Error('Saved build data is invalid.');
        }
        return builds;
    },

    write(builds) {
        localStorage.setItem(this.key, JSON.stringify(builds));
    }
};
