import osUtils from 'os-utils';

const POLLING_INTERVAL = 500; 

export function pollResources() {
    setInterval(async () => {
       const cpu = await getCPUUsage();
       console.log(cpu);
    }, POLLING_INTERVAL);
}

function getCPUUsage() {
    return new Promise((resolve) => {
        osUtils.cpuUsage(resolve);
    });
}