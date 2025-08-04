import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-technicien-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DaashboardComponent implements OnInit {
  pendingMissions = 0;

  chartDataLine: any[] = [];
  chartLabelsLine: string[] = [];

  chartDataPie: any[] = [];
  chartLabelsPie: string[] = [];

  chartDataDoughnut: any[] = [];
  chartLabelsDoughnut: string[] = [];

  chartDataBar: any[] = [];
  chartLabelsBar: string[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadPendingMissions();
    this.loadLineChartData();
    this.loadPieChartData();
    this.loadDoughnutChartData();
    this.loadBarChartData();
  }

  loadPendingMissions() {
    this.http.get<any>('http://localhost:8000/api/reclamations/stats/en-attente')
      .subscribe(res => this.pendingMissions = res.count);
  }

  loadLineChartData() {
    this.http.get<any>('http://localhost:8000/api/reclamations/stats/semaine')
      .subscribe(res => {
        this.chartLabelsLine = res.labels;
        this.chartDataLine = [{ data: res.values, label: 'Réclamations par semaine' }];
      });
  }

  loadPieChartData() {
    this.http.get<any>('http://localhost:8000/api/reclamations/stats/par-type')
      .subscribe(res => {
        this.chartLabelsPie = res.labels;
        this.chartDataPie = [{ data: res.values }];
      });
  }

  loadDoughnutChartData() {
    this.http.get<any>('http://localhost:8000/api/reclamations/stats/par-etat')
      .subscribe(res => {
        this.chartLabelsDoughnut = res.labels;
        this.chartDataDoughnut = [{ data: res.values }];
      });
  }

  loadBarChartData() {
    this.http.get<any>('http://localhost:8000/api/reclamations/stats/mois')
      .subscribe(res => {
        this.chartLabelsBar = res.labels;
        this.chartDataBar = [{ data: res.values, label: 'Réclamations mensuelles' }];
      });
  }
}
