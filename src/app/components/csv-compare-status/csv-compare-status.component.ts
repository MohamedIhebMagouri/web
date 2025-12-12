import { Component, Input, OnChanges } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-csv-compare-status',
  template: `
    @if (!participantsCsvUrl || !attendanceCsvUrl) {
      <div class="text-yellow-600">
        <span>Un fichier est manquant pour lancer la comparaison.</span>
      </div>
    }

    @if (participantsCsvUrl && attendanceCsvUrl) {
      @switch (status) {
        @case ('loading') {
          <span class="text-blue-600">Comparaison en cours...</span>
        }

        @case ('success') {
          <span class="text-green-600">{{ result }}</span>
        }

        @case ('error') {
          <span class="text-red-600">Erreur : {{ result }}</span>
        }

        @default { }
      }
    }
  `,
  standalone: true,
  imports: [CommonModule],
})
export class CsvCompareStatusComponent implements OnChanges {
  @Input() participantsCsvUrl: string | null = null;
  @Input() attendanceCsvUrl: string | null = null;

  status: 'loading' | 'success' | 'error' | null = null;
  result: string = '';

  constructor(private http: HttpClient) {}

  ngOnChanges() {
    console.log(this.attendanceCsvUrl);
    console.log(this.participantsCsvUrl);

    if (this.participantsCsvUrl && this.attendanceCsvUrl) {
      this.status = 'loading';
      this.result = '';

      console.log("juste avant l'appel de l'endpoint");

      this.http.get<{ result: string }>(
        `http://localhost:8080/api/files/compare-ids`,
        {
          params: {
            url1: this.participantsCsvUrl,
            url2: this.attendanceCsvUrl,
          },
        }
      ).subscribe({
        next: (res) => {
          this.status = 'success';
          this.result = res.result;
        },
        error: (err) => {
          this.status = 'error';
          this.result = err?.error?.result || 'Erreur lors de la comparaison.';
        },
      });
    } else {
      this.status = null;
      this.result = '';
    }
  }
}
