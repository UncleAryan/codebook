import osUtils from 'os-utils';

const POLLING_INTERVAL = 500; 

export function pollResources() {
    setInterval(async () => {
       const cpu = await getCPUUsage();
       const ram = getRAMUsage();
       console.log({cpu, ram});
    }, POLLING_INTERVAL);
}

function getCPUUsage() {
    return new Promise((resolve) => {
        osUtils.cpuUsage(resolve);
    });
}

function getRAMUsage() {
    return 1 - osUtils.freememPercentage();
}