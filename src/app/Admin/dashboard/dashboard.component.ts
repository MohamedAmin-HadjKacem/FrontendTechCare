import { Component, OnInit } from '@angular/core';
import * as Highcharts from 'highcharts';
import { MissionService } from 'src/app/service/mission.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  Highcharts = Highcharts;
  updateFlag = false; // Flag pour forcer la mise à jour du Pie Chart
  updateFlagBar = false; // Flag pour forcer la mise à jour du Bar Chart
  updateFlagDoughnut = false; // Flag pour forcer la mise à jour du Doughnut Chart

  chartOptionsPie: Highcharts.Options = {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Répartition des missions par état'
    },
    tooltip: {
      pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>'
    },
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: 'pointer',
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.y}'
        }
      }
    },
    series: [{
      type: 'pie',
      name: 'missions',
      data: []
    }]
  };

  chartOptionsBar: Highcharts.Options = {
    chart: {
      type: 'bar'
    },
    title: {
      text: 'Répartition des missions par type'
    },
    xAxis: {
      categories: [
        'Maintenance PC fixes',
        'Réparation portables',
        'Maintenance imprimantes',
        'Installation réseau',
        'Réparation périphériques'
      ],
      title: {
        text: 'Type de réclamation'
      }
    },
    yAxis: {
      min: 0,
      title: {
        text: 'Nombre de missions'
      }
    },
    series: [{
      type: 'bar',
      name: 'missions',
      data: [],
      color: '#0000ff'
    }],
    plotOptions: {
      bar: {
        dataLabels: {
          enabled: true
        }
      }
    }
  };

  chartOptionsLine: Highcharts.Options = {
    chart: {
      type: 'line'
    },
    title: {
      text: 'Line Chart Example'
    },
    xAxis: {
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May']
    },
    yAxis: {
      title: {
        text: 'Values'
      }
    },
    series: [{
      type: 'line',
      name: 'Sample Data',
      data: [1, 2, 3, 4, 5]
    }]
  };

  chartOptionsDoughnut: Highcharts.Options = {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Répartition des missions par localisation'
    },
    tooltip: {
      pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>'
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        allowPointSelect: true,
        cursor: 'pointer',
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.y}'
        }
      }
    },
    series: [{
      type: 'pie',
      name: 'missions',
      data: []
    }]
  };

  constructor(private apiService: MissionService) {}

  ngOnInit(): void {
    this.loadReclamations();
  }

  loadReclamations(): void {
    this.apiService.getReclamations().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          console.log('Données brutes reçues:', response.data);

          // Log toutes les valeurs du champ adress pour débogage
          const addresses = response.data.map((reclamation: any) => reclamation.adress);
          console.log('Valeurs du champ adress:', addresses);

          // Compter les missions par état (pour Pie Chart)
          const countsByEtat = response.data.reduce((acc: any, reclamation: any) => {
            const etat = reclamation.etat || 'Inconnu';
            acc[etat] = (acc[etat] || 0) + 1;
            return acc;
          }, {});

          console.log('Comptage par état:', countsByEtat);

          // Transformer en données pour le Pie Chart
          const pieData = Object.keys(countsByEtat).map((etat) => ({
            name: etat.charAt(0).toUpperCase() + etat.slice(1),
            y: countsByEtat[etat],
            color: this.getColorForEtat(etat)
          }));

          console.log('Données pour le Pie Chart:', pieData);

          // Mettre à jour les options du Pie Chart
          this.chartOptionsPie.series = [{
            type: 'pie',
            name: 'missions',
            data: pieData
          }];

          // Forcer la mise à jour du Pie Chart
          this.updateFlag = true;

          // Compter les missions par type (pour Bar Chart)
          const countsByType = response.data.reduce((acc: any, reclamation: any) => {
            const type = reclamation.type || 'Inconnu';
            acc[type] = (acc[type] || 0) + 1;
            return acc;
          }, {});

          console.log('Comptage par type:', countsByType);

          // Transformer en données pour le Bar Chart
          const barCategories = [
            'Maintenance PC fixes',
            'Réparation portables',
            'Maintenance imprimantes',
            'Installation réseau',
            'Réparation périphériques'
          ];
          const barData = barCategories.map((category) => countsByType[category] || 0);

          console.log('Données pour le Bar Chart:', barData);

          // Mettre à jour les options du Bar Chart
          this.chartOptionsBar.series = [{
            type: 'bar',
            name: 'missions',
            data: barData,
            color: '#0000ff'
          }];

          // Forcer la mise à jour du Bar Chart
          this.updateFlagBar = true;

          // Compter les missions par localisation (pour Doughnut Chart)
          const countsByLocation = response.data.reduce((acc: any, reclamation: any) => {
            const location = reclamation.adress || 'Inconnu';
            // Supprimer le mappage statique et utiliser directement la valeur de adress
            acc[location] = (acc[location] || 0) + 1;
            return acc;
          }, {});

          console.log('Comptage par localisation (brut):', countsByLocation);

          // Normaliser les localisations pour correspondre aux valeurs attendues
          const expectedLocations = ['Sfax', 'Sousse', 'Tataouine', 'Mahdia', 'Gabès', 'Tunis'];
          const normalizedCounts: { [key: string]: number } = {};
          expectedLocations.forEach((loc) => {
            normalizedCounts[loc] = 0;
          });

          // Mapper les localisations (à ajuster selon vos données)
          Object.keys(countsByLocation).forEach((location) => {
            const normalizedLocation = location.toLowerCase();
            if (normalizedLocation.includes('sfax')) normalizedCounts['Sfax'] += countsByLocation[location];
            else if (normalizedLocation.includes('sousse')) normalizedCounts['Sousse'] += countsByLocation[location];
            else if (normalizedLocation.includes('tataouine')) normalizedCounts['Tataouine'] += countsByLocation[location];
            else if (normalizedLocation.includes('mahdia')) normalizedCounts['Mahdia'] += countsByLocation[location];
            else if (normalizedLocation.includes('gabès') || normalizedLocation.includes('gabes')) normalizedCounts['Gabès'] += countsByLocation[location];
            else if (normalizedLocation.includes('tunis')) normalizedCounts['Tunis'] += countsByLocation[location];
            else console.log(`Localisation non reconnue: ${location}`);
          });

          console.log('Comptage par localisation (normalisé):', normalizedCounts);

          // Transformer en données pour le Doughnut Chart
          const doughnutData = expectedLocations.map((location) => ({
            name: location,
            y: normalizedCounts[location] || 0,
            color: this.getColorForLocation(location)
          }));

          console.log('Données pour le Doughnut Chart:', doughnutData);

          // Mettre à jour les options du Doughnut Chart
          this.chartOptionsDoughnut.series = [{
            type: 'pie',
            name: 'missions',
            data: doughnutData
          }];

          // Forcer la mise à jour du Doughnut Chart
          this.updateFlagDoughnut = true;

          // Log pour vérifier les options finales
          console.log('Options du Pie Chart:', this.chartOptionsPie);
          console.log('Options du Bar Chart:', this.chartOptionsBar);
          console.log('Options du Doughnut Chart:', this.chartOptionsDoughnut);
        } else {
          console.warn('Aucune donnée valide reçue:', response);
        }
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des missions:', error);
      }
    });
  }

  private getColorForEtat(etat: string): string {
    switch (etat.toLowerCase()) {
      case 'en cours':
        return '#FFA500'; // Orange
      case 'en attente':
        return '#FF0000'; // Rouge
      case 'terminée':
        return '#008000'; // Vert
      default:
        return '#808080'; // Gris pour inconnu
    }
  }

  private getColorForLocation(location: string): string {
    switch (location.toLowerCase()) {
      case 'sfax':
        return '#FF6347'; // Tomato
      case 'sousse':
        return '#4682B4'; // SteelBlue
      case 'tataouine':
        return '#FFD700'; // Gold
      case 'mahdia':
        return '#6A5ACD'; // SlateBlue
      case 'gabès':
        return '#FF4500'; // OrangeRed
      case 'tunis':
        return '#32CD32'; // LimeGreen
      default:
        return '#808080'; // Gris pour inconnu
    }
  }
}
