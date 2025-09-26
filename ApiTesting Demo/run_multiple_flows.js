#!/usr/bin/env node

/**
 * Script para ejecutar múltiples flujos automatizados y generar reportes
 */

const { runAutomatedFlow } = require('./automated_flow.js');
const fs = require('fs');

// Configuración
const DEFAULT_RUNS = 3;
const DELAY_BETWEEN_RUNS = 2000; // 2 segundos

// Función para esperar un tiempo determinado
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Función para ejecutar múltiples flujos
async function runMultipleFlows(numberOfRuns = DEFAULT_RUNS) {
    console.log(`🚀 Ejecutando ${numberOfRuns} flujos automatizados`);
    console.log('=' .repeat(60));
    
    const results = [];
    let successCount = 0;
    let failureCount = 0;
    
    for (let i = 1; i <= numberOfRuns; i++) {
        console.log(`\n🔄 Ejecutando flujo ${i}/${numberOfRuns}`);
        console.log('-' .repeat(40));
        
        const startTime = Date.now();
        
        try {
            await runAutomatedFlow();
            const endTime = Date.now();
            const duration = endTime - startTime;
            
            results.push({
                run: i,
                status: 'SUCCESS',
                duration: duration,
                timestamp: new Date().toISOString()
            });
            
            successCount++;
            console.log(`✅ Flujo ${i} completado en ${duration}ms`);
            
        } catch (error) {
            const endTime = Date.now();
            const duration = endTime - startTime;
            
            results.push({
                run: i,
                status: 'FAILURE',
                duration: duration,
                error: error.message,
                timestamp: new Date().toISOString()
            });
            
            failureCount++;
            console.log(`❌ Flujo ${i} falló: ${error.message}`);
        }
        
        // Esperar antes del siguiente flujo (excepto en el último)
        if (i < numberOfRuns) {
            console.log(`⏳ Esperando ${DELAY_BETWEEN_RUNS}ms antes del siguiente flujo...`);
            await sleep(DELAY_BETWEEN_RUNS);
        }
    }
    
    // Generar reporte
    generateReport(results, successCount, failureCount);
    
    return results;
}

// Función para generar reporte
function generateReport(results, successCount, failureCount) {
    console.log('\n' + '=' .repeat(60));
    console.log('📊 REPORTE DE EJECUCIÓN');
    console.log('=' .repeat(60));
    
    console.log(`\n📈 Estadísticas generales:`);
    console.log(`   Total de ejecuciones: ${results.length}`);
    console.log(`   ✅ Exitosas: ${successCount} (${((successCount / results.length) * 100).toFixed(1)}%)`);
    console.log(`   ❌ Fallidas: ${failureCount} (${((failureCount / results.length) * 100).toFixed(1)}%)`);
    
    // Calcular estadísticas de tiempo
    const successfulRuns = results.filter(r => r.status === 'SUCCESS');
    if (successfulRuns.length > 0) {
        const durations = successfulRuns.map(r => r.duration);
        const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
        const minDuration = Math.min(...durations);
        const maxDuration = Math.max(...durations);
        
        console.log(`\n⏱️ Tiempos de ejecución (solo exitosas):`);
        console.log(`   Promedio: ${avgDuration.toFixed(0)}ms`);
        console.log(`   Mínimo: ${minDuration}ms`);
        console.log(`   Máximo: ${maxDuration}ms`);
    }
    
    // Mostrar detalles de cada ejecución
    console.log(`\n📋 Detalle de ejecuciones:`);
    results.forEach(result => {
        const status = result.status === 'SUCCESS' ? '✅' : '❌';
        const duration = `${result.duration}ms`;
        const error = result.error ? ` - Error: ${result.error}` : '';
        console.log(`   ${status} Flujo ${result.run}: ${duration}${error}`);
    });
    
    // Guardar reporte en archivo
    saveReportToFile(results, successCount, failureCount);
}

// Función para guardar reporte en archivo
function saveReportToFile(results, successCount, failureCount) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `report_${timestamp}.json`;
    
    const report = {
        timestamp: new Date().toISOString(),
        summary: {
            total: results.length,
            successful: successCount,
            failed: failureCount,
            successRate: ((successCount / results.length) * 100).toFixed(1) + '%'
        },
        results: results
    };
    
    try {
        fs.writeFileSync(filename, JSON.stringify(report, null, 2));
        console.log(`\n💾 Reporte guardado en: ${filename}`);
    } catch (error) {
        console.log(`\n⚠️ No se pudo guardar el reporte: ${error.message}`);
    }
}

// Función principal
async function main() {
    const args = process.argv.slice(2);
    const numberOfRuns = args[0] ? parseInt(args[0]) : DEFAULT_RUNS;
    
    if (isNaN(numberOfRuns) || numberOfRuns < 1) {
        console.error('❌ Número de ejecuciones inválido. Debe ser un número mayor a 0.');
        process.exit(1);
    }
    
    try {
        await runMultipleFlows(numberOfRuns);
        console.log('\n🎉 ¡Todas las ejecuciones completadas!');
    } catch (error) {
        console.error('\n❌ Error en la ejecución múltiple:', error.message);
        process.exit(1);
    }
}

// Ejecutar si el script se llama directamente
if (require.main === module) {
    console.log('🔄 Script de Ejecución Múltiple - API Testing');
    console.log('Uso: node run_multiple_flows.js [número_de_ejecuciones]');
    console.log('Ejemplo: node run_multiple_flows.js 5\n');
    
    main();
}

module.exports = {
    runMultipleFlows,
    generateReport,
    saveReportToFile
};
