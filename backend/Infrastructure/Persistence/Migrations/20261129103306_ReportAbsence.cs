using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ReportAbsence : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<Guid>(
                name: "AssignedEmployeeId",
                table: "Shifts",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");

            migrationBuilder.AddColumn<string>(
                name: "AbsenceReason",
                table: "Shifts",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AbsentEmployeeIds",
                table: "Shifts",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<Guid>(
                name: "OriginalEmployeeId",
                table: "Shifts",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.Sql(
                """
                UPDATE "Shifts"
                SET "OriginalEmployeeId" = "AssignedEmployeeId"
                WHERE "AssignedEmployeeId" IS NOT NULL;
                """);

            migrationBuilder.AlterColumn<Guid>(
                name: "OriginalEmployeeId",
                table: "Shifts",
                type: "uuid",
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldDefaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateIndex(
                name: "IX_Shifts_OriginalEmployeeId",
                table: "Shifts",
                column: "OriginalEmployeeId");

            migrationBuilder.AddForeignKey(
                name: "FK_Shifts_Employees_OriginalEmployeeId",
                table: "Shifts",
                column: "OriginalEmployeeId",
                principalTable: "Employees",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Shifts_Employees_OriginalEmployeeId",
                table: "Shifts");

            migrationBuilder.DropIndex(
                name: "IX_Shifts_OriginalEmployeeId",
                table: "Shifts");

            migrationBuilder.DropColumn(
                name: "AbsenceReason",
                table: "Shifts");

            migrationBuilder.DropColumn(
                name: "AbsentEmployeeIds",
                table: "Shifts");

            migrationBuilder.DropColumn(
                name: "OriginalEmployeeId",
                table: "Shifts");

            migrationBuilder.AlterColumn<Guid>(
                name: "AssignedEmployeeId",
                table: "Shifts",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);
        }
    }
}
