import osUtils from 'os-utils';

const POLLING_INTERVAL = 500; 

export function pollResources() {
    setInterval(() => {
        getCPUUsage();
    }, POLLING_INTERVAL);
}

function getCPUUsage() {
    osUtils.cpuUsage((percentage) => {
        console.log(percentage);
    });
}